import {
  createPublicClient,
  createWalletClient,
  defineChain,
  http,
  formatEther,
  formatGwei,
  parseEther,
  type Address,
  type Hex,
} from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { type EvmChainConfig } from './chains';
import {
  calculateGasMultiplierWei,
  calculateMaxWithdrawableWei,
  encodeErc1155SafeTransferCalldata,
  encodeErc20TransferCalldata,
  encodeErc721SafeTransferCalldata,
  normalizePrivateKey,
  parseEip7702Delegation,
  type SponsorWalletRecord,
} from './evmUtils';

const ERC20_ABI = [
  {
    name: 'symbol',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'string' }],
  },
  {
    name: 'decimals',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint8' }],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ type: 'uint256' }],
  },
] as const;

export function buildViemChain(config: EvmChainConfig) {
  return defineChain({
    id: config.chainId,
    name: config.name,
    nativeCurrency: {
      name: config.nativeSymbol,
      symbol: config.nativeSymbol,
      decimals: config.nativeDecimals,
    },
    rpcUrls: {
      default: { http: [config.rpcUrl, ...config.fallbackRpcUrls] },
    },
    blockExplorers: {
      default: { name: `${config.name} Explorer`, url: config.explorerUrl },
    },
  });
}

export function createClientForRpc(rpcUrl: string, chain?: EvmChainConfig) {
  const viemChain = chain
    ? buildViemChain(chain)
    : undefined;
  return createPublicClient({
    chain: viemChain,
    transport: http(rpcUrl, { timeout: 10000, retryCount: 1 }),
  });
}

export function generateSponsorWallet(): SponsorWalletRecord {
  const privateKey = generatePrivateKey();
  const account = privateKeyToAccount(privateKey);
  return {
    address: account.address,
    privateKey,
    createdAt: Date.now(),
    source: 'generated',
  };
}

export function importSponsorWallet(rawPrivateKey: string): SponsorWalletRecord {
  const normalized = normalizePrivateKey(rawPrivateKey);
  if (!normalized) {
    throw new Error('Enter a valid 64-character hexadecimal EVM private key.');
  }
  const account = privateKeyToAccount(normalized);
  return {
    address: account.address,
    privateKey: normalized,
    createdAt: Date.now(),
    source: 'imported',
  };
}

export function deriveAddressFromPrivateKey(rawPrivateKey: string): `0x${string}` | null {
  const normalized = normalizePrivateKey(rawPrivateKey);
  if (!normalized) return null;
  try {
    return privateKeyToAccount(normalized).address;
  } catch {
    return null;
  }
}

export async function fetchNativeBalance(
  rpcUrl: string,
  address: `0x${string}`,
  chain?: EvmChainConfig
): Promise<{ wei: bigint; formatted: string }> {
  const client = createClientForRpc(rpcUrl, chain);
  const wei = await client.getBalance({ address });
  return { wei, formatted: formatEther(wei) };
}

export async function fetchGasPrice(
  rpcUrl: string,
  chain?: EvmChainConfig
): Promise<{ wei: bigint; gwei: string }> {
  const client = createClientForRpc(rpcUrl, chain);
  const wei = await client.getGasPrice();
  return { wei, gwei: formatGwei(wei) };
}

export async function fetchErc20Info(
  rpcUrl: string,
  tokenAddress: `0x${string}`,
  holderAddress: `0x${string}`,
  chain?: EvmChainConfig
): Promise<{ symbol: string; decimals: number; balanceRaw: bigint }> {
  const client = createClientForRpc(rpcUrl, chain);
  const [symbol, decimals, balanceRaw] = await Promise.all([
    client.readContract({
      address: tokenAddress,
      abi: ERC20_ABI,
      functionName: 'symbol',
    }).catch(() => 'TOKEN'),
    client.readContract({
      address: tokenAddress,
      abi: ERC20_ABI,
      functionName: 'decimals',
    }).catch(() => 18),
    client.readContract({
      address: tokenAddress,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [holderAddress],
    }),
  ]);
  return {
    symbol: String(symbol),
    decimals: Number(decimals),
    balanceRaw: BigInt(balanceRaw),
  };
}

export interface RpcCheckResult {
  rpcUrl: string;
  chainId: number;
  blockNumber: bigint;
  gasPriceGwei: string;
  eip7702Status: 'supported' | 'unconfirmed' | 'unsupported';
  statusNote: string;
}

export async function checkChainRpcSupport(rpcUrl: string): Promise<RpcCheckResult> {
  const client = createPublicClient({
    transport: http(rpcUrl, { timeout: 10000, retryCount: 1 }),
  });

  const [chainId, blockNumber, gasPrice] = await Promise.all([
    client.getChainId(),
    client.getBlockNumber(),
    client.getGasPrice(),
  ]);

  let eip7702Status: RpcCheckResult['eip7702Status'] = 'unconfirmed';
  let statusNote =
    'RPC responded cleanly. Verify EIP-7702 (type 0x04) activation on this network before broadcasting a live rescue.';

  try {
    // Check whether the node recognizes blob/pectra RPC fields on latest block
    const block = await client.getBlock({ blockNumber });
    if (block && typeof (block as { blobGasUsed?: bigint }).blobGasUsed !== 'undefined') {
      eip7702Status = 'supported';
      statusNote =
        'Modern EVM header detected (post-Dencun/Pectra). Type 0x04 EIP-7702 authorization transactions can be tested with the delegation contract below.';
    }
  } catch {
    eip7702Status = 'unconfirmed';
  }

  return {
    rpcUrl,
    chainId,
    blockNumber,
    gasPriceGwei: formatGwei(gasPrice),
    eip7702Status,
    statusNote,
  };
}

export async function inspectAddressBytecode(
  rpcUrl: string,
  address: `0x${string}`,
  chain?: EvmChainConfig
): Promise<{
  hasCode: boolean;
  bytecodeLength: number;
  isDelegated: boolean;
  delegateAddress: string | null;
  matchesAutosweeper: boolean;
}> {
  const client = createClientForRpc(rpcUrl, chain);
  const bytecode = await client.getCode({ address });
  const parsed = parseEip7702Delegation(bytecode);
  const hasCode = Boolean(bytecode && bytecode !== '0x');
  return {
    hasCode,
    bytecodeLength: hasCode && bytecode ? (bytecode.length - 2) / 2 : 0,
    ...parsed,
  };
}

export interface RescueCallItem {
  to: Address;
  valueWei: bigint;
  data: Hex;
  label: string;
}

export interface BuiltRescueBundle {
  operationLabel: string;
  chainId: number;
  chainName: string;
  delegationContract: Address;
  sponsorAddress: Address;
  compromisedAddress: Address;
  recipientAddress: Address;
  calls: RescueCallItem[];
  gasPriceGwei: string;
  estimatedGasLimit: bigint;
  estimatedCostEth: string;
  authorizationSigned: boolean;
}

export function buildNftRescueCall(params: {
  standard: 'erc721' | 'erc1155';
  contractAddress: Address;
  from: Address;
  to: Address;
  tokenId: string;
  quantity?: string;
}): RescueCallItem {
  const id = BigInt(params.tokenId.trim() || '0');
  if (params.standard === 'erc1155') {
    const qty = BigInt(params.quantity?.trim() || '1');
    return {
      to: params.contractAddress,
      valueWei: 0n,
      data: encodeErc1155SafeTransferCalldata(params.from, params.to, id, qty),
      label: `ERC-1155 #${id.toString()} ×${qty.toString()}`,
    };
  }
  return {
    to: params.contractAddress,
    valueWei: 0n,
    data: encodeErc721SafeTransferCalldata(params.from, params.to, id),
    label: `ERC-721 #${id.toString()}`,
  };
}

export function buildTokenTransferCall(params: {
  tokenAddress: Address;
  recipient: Address;
  amountWei: bigint;
  symbol?: string;
}): RescueCallItem {
  return {
    to: params.tokenAddress,
    valueWei: 0n,
    data: encodeErc20TransferCalldata(params.recipient, params.amountWei),
    label: `Transfer ${params.symbol ?? 'ERC-20'}`,
  };
}

/**
 * Signs a real EIP-7702 authorization locally in the browser and broadcasts
 * a sponsor-paid type 0x04 transaction targeting the compromised EOA.
 * Private keys never leave the client device.
 */
export async function executeSponsoredEip7702Rescue(params: {
  chain: EvmChainConfig;
  sponsorPrivateKey: Hex;
  compromisedPrivateKey: Hex;
  delegationContract: Address;
  primaryTarget: Address;
  primaryData: Hex;
  primaryValueEth?: string;
  gasMultiplier: number;
  customGasGwei?: string;
}): Promise<{ txHash: Hex; authorizationAddress: Address; nonce: number }> {
  const viemChain = buildViemChain(params.chain);
  const publicClient = createPublicClient({
    chain: viemChain,
    transport: http(params.chain.rpcUrl, { timeout: 15000, retryCount: 1 }),
  });

  const sponsorAccount = privateKeyToAccount(params.sponsorPrivateKey);
  const compromisedAccount = privateKeyToAccount(params.compromisedPrivateKey);

  const walletClient = createWalletClient({
    account: sponsorAccount,
    chain: viemChain,
    transport: http(params.chain.rpcUrl, { timeout: 15000, retryCount: 1 }),
  });

  const baseGasPrice = params.customGasGwei && Number(params.customGasGwei) > 0
    ? BigInt(Math.round(Number(params.customGasGwei) * 1e9))
    : await publicClient.getGasPrice();

  const maxFeePerGas = calculateGasMultiplierWei(baseGasPrice, params.gasMultiplier);
  const maxPriorityFeePerGas = maxFeePerGas / 10n > 0n ? maxFeePerGas / 10n : maxFeePerGas;

  const compromisedNonce = await publicClient.getTransactionCount({
    address: compromisedAccount.address,
  });

  // Real client-side EIP-7702 authorization signing (never sent anywhere except RPC)
  const authorization = await walletClient.signAuthorization({
    account: compromisedAccount,
    contractAddress: params.delegationContract,
    chainId: params.chain.chainId,
    nonce: compromisedNonce,
  });

  const valueWei = params.primaryValueEth && Number(params.primaryValueEth) > 0
    ? parseEther(params.primaryValueEth)
    : 0n;

  const txHash = await walletClient.sendTransaction({
    account: sponsorAccount,
    authorizationList: [authorization],
    to: params.primaryTarget,
    data: params.primaryData,
    value: valueWei,
    maxFeePerGas,
    maxPriorityFeePerGas,
  });

  return {
    txHash,
    authorizationAddress: params.delegationContract,
    nonce: compromisedNonce,
  };
}

export async function withdrawSponsorGas(params: {
  chain: EvmChainConfig;
  sponsorPrivateKey: Hex;
  recipient: Address;
  amountEth: string | 'max';
  gasMultiplier: number;
}): Promise<{ txHash: Hex; sentWei: bigint }> {
  const viemChain = buildViemChain(params.chain);
  const publicClient = createPublicClient({
    chain: viemChain,
    transport: http(params.chain.rpcUrl, { timeout: 15000, retryCount: 1 }),
  });
  const sponsorAccount = privateKeyToAccount(params.sponsorPrivateKey);
  const walletClient = createWalletClient({
    account: sponsorAccount,
    chain: viemChain,
    transport: http(params.chain.rpcUrl, { timeout: 15000, retryCount: 1 }),
  });

  const [balanceWei, baseGasPrice] = await Promise.all([
    publicClient.getBalance({ address: sponsorAccount.address }),
    publicClient.getGasPrice(),
  ]);

  const gasPrice = calculateGasMultiplierWei(baseGasPrice, params.gasMultiplier);
  const gasLimit = 21000n;
  const maxWei = calculateMaxWithdrawableWei(balanceWei, gasPrice, gasLimit);

  if (maxWei <= 0n) {
    throw new Error(`Insufficient ${params.chain.nativeSymbol} balance to cover network gas.`);
  }

  const sendWei = params.amountEth === 'max' ? maxWei : parseEther(params.amountEth);
  if (sendWei <= 0n || sendWei > maxWei) {
    throw new Error(
      `Amount exceeds max withdrawable (${formatEther(maxWei)} ${params.chain.nativeSymbol}).`
    );
  }

  const txHash = await walletClient.sendTransaction({
    account: sponsorAccount,
    to: params.recipient,
    value: sendWei,
    gas: gasLimit,
    gasPrice,
  });

  return { txHash, sentWei: sendWei };
}
