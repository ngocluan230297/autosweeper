import {
  concat,
  createPublicClient,
  createWalletClient,
  decodeErrorResult,
  defineChain,
  encodeAbiParameters,
  encodeFunctionData,
  encodePacked,
  fallback,
  formatEther,
  formatGwei,
  getAddress,
  http,
  keccak256,
  parseAbiParameters,
  parseEther,
  recoverAddress,
  serializeSignature,
  toBytes,
  type Address,
  type Hex,
} from 'viem';
import { generatePrivateKey, privateKeyToAccount, sign } from 'viem/accounts';
import { type EvmChainConfig } from './chains';
import {
  TESTCLAIM_ABI,
  TESTCLAIM_DEFAULT_DEADLINE_SECONDS,
  TESTCLAIM_DOMAIN_TYPEHASH,
  TESTCLAIM_EIP712_NAME,
  TESTCLAIM_EIP712_VERSION,
  TESTCLAIM_ERROR_MESSAGES,
  TESTCLAIM_MOVE_NFT_TYPEHASH,
  TESTCLAIM_NFT_ITEM_TYPEHASH,
  TESTCLAIM_RESCUE_TYPEHASH,
  TESTCLAIM_STD_ERC1155,
  TESTCLAIM_STD_ERC721,
  TESTCLAIM_TRANSFER_TOKEN_TYPEHASH,
  TESTCLAIM_ZERO_ADDRESS,
  type TestclaimNftItem,
} from './testclaimAbi';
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

export function buildRpcTransport(
  primaryRpcUrl: string,
  chain?: EvmChainConfig,
  timeout = 12_000
) {
  const candidates = [primaryRpcUrl, ...(chain?.fallbackRpcUrls ?? [])].filter(
    (url, idx, arr) => Boolean(url) && arr.indexOf(url) === idx
  );
  if (candidates.length <= 1) {
    return http(primaryRpcUrl, { timeout, retryCount: 1 });
  }
  return fallback(
    candidates.map((url) => http(url, { timeout, retryCount: 1 })),
    { rank: false }
  );
}

export function createClientForRpc(rpcUrl: string, chain?: EvmChainConfig) {
  const viemChain = chain ? buildViemChain(chain) : undefined;
  return createPublicClient({
    chain: viemChain,
    transport: buildRpcTransport(rpcUrl, chain, 10_000),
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

export type TxConfirmationStatus = 'confirmed' | 'reverted' | 'pending_timeout';

export interface TxConfirmationResult {
  status: TxConfirmationStatus;
  blockNumber?: bigint;
  gasUsed?: bigint;
  reason?: string;
}

export function decodeTestclaimError(err: unknown): string {
  const seen = new Set<unknown>();
  let curr: unknown = err;
  for (let depth = 0; depth < 5 && curr && typeof curr === 'object' && !seen.has(curr); depth++) {
    seen.add(curr);
    const obj = curr as { data?: unknown; cause?: unknown };
    const candidate = obj.data;
    if (typeof candidate === 'string' && candidate.startsWith('0x') && candidate.length >= 10) {
      try {
        const decoded = decodeErrorResult({ abi: TESTCLAIM_ABI, data: candidate as Hex });
        const friendly = TESTCLAIM_ERROR_MESSAGES[decoded.errorName];
        if (friendly) return `${decoded.errorName}: ${friendly}`;
        return `Contract reverted: ${decoded.errorName}`;
      } catch {
        // Keep checking deeper causes
      }
    }
    curr = obj.cause;
  }

  const rawObj = err as {
    shortMessage?: string;
    message?: string;
    cause?: { shortMessage?: string; message?: string };
  };
  const msg = rawObj?.shortMessage || rawObj?.cause?.shortMessage || rawObj?.message || 'Transaction failed.';
  for (const [name, friendly] of Object.entries(TESTCLAIM_ERROR_MESSAGES)) {
    if (msg.includes(name)) return `${name}: ${friendly}`;
  }
  return msg;
}

export async function waitForTxConfirmation(
  chain: EvmChainConfig,
  txHash: Hex,
  timeoutMs = 60_000
): Promise<TxConfirmationResult> {
  const publicClient = createPublicClient({
    chain: buildViemChain(chain),
    transport: buildRpcTransport(chain.rpcUrl, chain, 15_000),
  });

  try {
    const receipt = await publicClient.waitForTransactionReceipt({
      hash: txHash,
      confirmations: 1,
      pollingInterval: 2000,
      timeout: timeoutMs,
    });
    if (receipt.status === 'success') {
      return {
        status: 'confirmed',
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed,
      };
    }
    return {
      status: 'reverted',
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed,
      reason: `Transaction was mined in block #${receipt.blockNumber.toString()} but reverted on-chain.`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message.toLowerCase().includes('timed out')) {
      return {
        status: 'pending_timeout',
        reason: 'Still pending or not yet indexed by the RPC after 60s. Check the explorer link.',
      };
    }
    return {
      status: 'pending_timeout',
      reason: decodeTestclaimError(err),
    };
  }
}

async function resolveFeeParams(
  publicClient: ReturnType<typeof createPublicClient>,
  gasMultiplier: number,
  customGasGwei?: string
): Promise<{ maxFeePerGas: bigint; maxPriorityFeePerGas: bigint }> {
  if (customGasGwei && Number(customGasGwei) > 0) {
    const customWei = BigInt(Math.round(Number(customGasGwei) * 1e9));
    const priority = customWei / 5n > 0n ? customWei / 5n : customWei;
    return { maxFeePerGas: customWei, maxPriorityFeePerGas: priority };
  }
  try {
    const fees = await publicClient.estimateFeesPerGas();
    if (fees.maxFeePerGas && fees.maxPriorityFeePerGas) {
      const maxFeePerGas = calculateGasMultiplierWei(fees.maxFeePerGas, gasMultiplier);
      const rawPriority = calculateGasMultiplierWei(fees.maxPriorityFeePerGas, gasMultiplier);
      const maxPriorityFeePerGas = rawPriority <= maxFeePerGas ? rawPriority : maxFeePerGas;
      return { maxFeePerGas, maxPriorityFeePerGas };
    }
  } catch {
    // Fallback to legacy getGasPrice
  }
  const baseGasPrice = await publicClient.getGasPrice();
  const maxFeePerGas = calculateGasMultiplierWei(baseGasPrice, gasMultiplier);
  const maxPriorityFeePerGas = maxFeePerGas / 5n > 0n ? maxFeePerGas / 5n : maxFeePerGas;
  return { maxFeePerGas, maxPriorityFeePerGas };
}

export function hashTestclaimTokens(tokens: Address[]): Hex {
  if (tokens.length === 0) return keccak256('0x');
  const checksummed = tokens.map((t) => getAddress(t));
  return keccak256(encodePacked(['address[]'], [checksummed]));
}

export function hashTestclaimNfts(nfts: TestclaimNftItem[]): Hex {
  if (nfts.length === 0) return keccak256('0x');
  const itemHashes = nfts.map((item) =>
    keccak256(
      encodeAbiParameters(parseAbiParameters('bytes32, address, uint256, uint256, uint8'), [
        TESTCLAIM_NFT_ITEM_TYPEHASH,
        getAddress(item.token),
        item.tokenId,
        item.amount,
        item.standard,
      ])
    )
  );
  return keccak256(concat(itemHashes));
}

export function buildTestclaimDomainSeparator(chainId: number, verifyingAccount: Address): Hex {
  return keccak256(
    encodeAbiParameters(parseAbiParameters('bytes32, bytes32, bytes32, uint256, address'), [
      TESTCLAIM_DOMAIN_TYPEHASH,
      keccak256(toBytes(TESTCLAIM_EIP712_NAME)),
      keccak256(toBytes(TESTCLAIM_EIP712_VERSION)),
      BigInt(chainId),
      getAddress(verifyingAccount),
    ])
  );
}

export function buildTestclaimEip712Digest(params: {
  chainId: number;
  accountAddress: Address;
  structHash: Hex;
}): Hex {
  const domainSeparator = buildTestclaimDomainSeparator(params.chainId, params.accountAddress);
  return keccak256(concat(['0x1901', domainSeparator, params.structHash]));
}

export function buildMoveErc20StructHash(params: {
  safeRecipient: Address;
  tokens: Address[];
  feeWallet: Address;
  referrer: Address;
  testclaim: Address;
  sponsor: Address;
  nonce: bigint;
  deadline: bigint;
}): Hex {
  return keccak256(
    encodeAbiParameters(
      parseAbiParameters(
        'bytes32, address, bytes32, address, address, address, address, uint256, uint256'
      ),
      [
        TESTCLAIM_TRANSFER_TOKEN_TYPEHASH,
        getAddress(params.safeRecipient),
        hashTestclaimTokens(params.tokens),
        getAddress(params.feeWallet),
        getAddress(params.referrer),
        getAddress(params.testclaim),
        getAddress(params.sponsor),
        params.nonce,
        params.deadline,
      ]
    )
  );
}

export function buildMoveNftStructHash(params: {
  safeRecipient: Address;
  nfts: TestclaimNftItem[];
  referrer: Address;
  testclaim: Address;
  sponsor: Address;
  nonce: bigint;
  deadline: bigint;
}): Hex {
  return keccak256(
    encodeAbiParameters(
      parseAbiParameters('bytes32, address, bytes32, address, address, address, uint256, uint256'),
      [
        TESTCLAIM_MOVE_NFT_TYPEHASH,
        getAddress(params.safeRecipient),
        hashTestclaimNfts(params.nfts),
        getAddress(params.referrer),
        getAddress(params.testclaim),
        getAddress(params.sponsor),
        params.nonce,
        params.deadline,
      ]
    )
  );
}

export function buildRescueStructHash(params: {
  safeRecipient: Address;
  tokens: Address[];
  nfts: TestclaimNftItem[];
  claimTarget: Address;
  claimData: Hex;
  claimValue: bigint;
  feeWallet: Address;
  referrer: Address;
  testclaim: Address;
  sponsor: Address;
  nonce: bigint;
  deadline: bigint;
}): Hex {
  return keccak256(
    encodeAbiParameters(
      parseAbiParameters(
        'bytes32, address, bytes32, bytes32, address, bytes32, uint256, address, address, address, address, uint256, uint256'
      ),
      [
        TESTCLAIM_RESCUE_TYPEHASH,
        getAddress(params.safeRecipient),
        hashTestclaimTokens(params.tokens),
        hashTestclaimNfts(params.nfts),
        getAddress(params.claimTarget),
        keccak256(params.claimData),
        params.claimValue,
        getAddress(params.feeWallet),
        getAddress(params.referrer),
        getAddress(params.testclaim),
        getAddress(params.sponsor),
        params.nonce,
        params.deadline,
      ]
    )
  );
}

export async function signTestclaimDigest(params: {
  privateKey: Hex;
  accountAddress: Address;
  chainId: number;
  structHash: Hex;
}): Promise<Hex> {
  const digest = buildTestclaimEip712Digest({
    chainId: params.chainId,
    accountAddress: params.accountAddress,
    structHash: params.structHash,
  });
  const rawSig = await sign({ hash: digest, privateKey: params.privateKey });
  const signature = serializeSignature(rawSig);
  const recovered = await recoverAddress({ hash: digest, signature });
  if (recovered.toLowerCase() !== params.accountAddress.toLowerCase()) {
    throw new Error('Local EIP-712 signature verification failed (recovered address mismatch).');
  }
  return signature;
}

export async function verifyTestclaimContract(params: {
  publicClient: ReturnType<typeof createPublicClient>;
  testclaimAddress: Address;
  compromisedAddress: Address;
  sponsorAddress: Address;
  chainName: string;
}): Promise<{ feeWallet: Address; nonce: bigint }> {
  const code = await params.publicClient.getCode({ address: params.testclaimAddress });
  if (!code || code === '0x') {
    throw new Error(
      `No testclaim contract bytecode found at ${params.testclaimAddress} on ${params.chainName}.`
    );
  }

  const [name, version, paused, isBlocked, feeWallet, nonce] = await Promise.all([
    params.publicClient.readContract({
      address: params.testclaimAddress,
      abi: TESTCLAIM_ABI,
      functionName: 'NAME',
    }),
    params.publicClient.readContract({
      address: params.testclaimAddress,
      abi: TESTCLAIM_ABI,
      functionName: 'VERSION',
    }),
    params.publicClient.readContract({
      address: params.testclaimAddress,
      abi: TESTCLAIM_ABI,
      functionName: 'paused',
    }),
    params.publicClient.readContract({
      address: params.testclaimAddress,
      abi: TESTCLAIM_ABI,
      functionName: 'blocked',
      args: [params.compromisedAddress],
    }),
    params.publicClient.readContract({
      address: params.testclaimAddress,
      abi: TESTCLAIM_ABI,
      functionName: 'feeWallet',
    }),
    params.publicClient.readContract({
      address: params.testclaimAddress,
      abi: TESTCLAIM_ABI,
      functionName: 'getNonce',
      args: [params.compromisedAddress, params.sponsorAddress],
    }),
  ]);

  if (name !== TESTCLAIM_EIP712_NAME || version !== TESTCLAIM_EIP712_VERSION) {
    throw new Error(
      `Unexpected contract domain (${String(name)} v${String(version)}). Expected ${TESTCLAIM_EIP712_NAME} v${TESTCLAIM_EIP712_VERSION}.`
    );
  }
  if (paused) {
    throw new Error(TESTCLAIM_ERROR_MESSAGES.ContractPaused);
  }
  if (isBlocked) {
    throw new Error(TESTCLAIM_ERROR_MESSAGES.AccountIsBlocked);
  }

  return {
    feeWallet: getAddress(feeWallet),
    nonce: BigInt(nonce),
  };
}

export async function clearEip7702Delegation(params: {
  chain: EvmChainConfig;
  sponsorPrivateKey: Hex;
  compromisedPrivateKey: Hex;
  gasMultiplier: number;
  customGasGwei?: string;
}): Promise<{ txHash: Hex; confirmation: TxConfirmationResult }> {
  const viemChain = buildViemChain(params.chain);
  const transport = buildRpcTransport(params.chain.rpcUrl, params.chain, 15_000);
  const publicClient = createPublicClient({ chain: viemChain, transport });
  const sponsorAccount = privateKeyToAccount(params.sponsorPrivateKey);
  const compromisedAccount = privateKeyToAccount(params.compromisedPrivateKey);
  const walletClient = createWalletClient({
    account: sponsorAccount,
    chain: viemChain,
    transport,
  });

  const { maxFeePerGas, maxPriorityFeePerGas } = await resolveFeeParams(
    publicClient,
    params.gasMultiplier,
    params.customGasGwei
  );
  const nonce = await publicClient.getTransactionCount({
    address: compromisedAccount.address,
    blockTag: 'pending',
  });
  const clearAuth = await walletClient.signAuthorization({
    account: compromisedAccount,
    contractAddress: TESTCLAIM_ZERO_ADDRESS,
    chainId: params.chain.chainId,
    nonce,
  });

  const txHash = await walletClient.sendTransaction({
    account: sponsorAccount,
    authorizationList: [clearAuth],
    to: compromisedAccount.address,
    value: 0n,
    data: '0x',
    gas: 60_000n,
    maxFeePerGas,
    maxPriorityFeePerGas,
  });

  const confirmation = await waitForTxConfirmation(params.chain, txHash);
  return { txHash, confirmation };
}

export type RescueStage =
  | 'verifying'
  | 'signing'
  | 'simulating'
  | 'broadcasting'
  | 'confirming'
  | 'cleaning';

export interface RescueStepResult {
  action: 'rescue' | 'moveERC20' | 'moveNFT';
  txHash: Hex;
  confirmation: TxConfirmationResult;
}

/**
 * Verifies the deployed testclaimWeb contract, signs the exact EIP-712 digest
 * locally with the compromised key (verifyingContract = compromised EOA),
 * attaches an EIP-7702 authorization only when needed, simulates via estimateGas,
 * broadcasts a sponsor-paid tx targeting the testclaim contract, waits for
 * block confirmation, and optionally clears EIP-7702 delegation afterward.
 * Private keys never leave the client device.
 */
export async function executeSponsoredEip7702Rescue(params: {
  chain: EvmChainConfig;
  sponsorPrivateKey: Hex;
  compromisedPrivateKey: Hex;
  delegationContract: Address;
  safeRecipient: Address;
  tokens?: Address[];
  nfts?: TestclaimNftItem[];
  claimTarget?: Address;
  claimData?: Hex;
  claimValueEth?: string;
  referrer?: Address;
  deadlineSeconds?: number;
  clearDelegationAfter?: boolean;
  gasMultiplier: number;
  customGasGwei?: string;
  onStage?: (stage: RescueStage, detail?: string) => void;
  onBroadcast?: (txHash: Hex, action: 'rescue' | 'moveERC20' | 'moveNFT') => void;
}): Promise<{
  txHash: Hex;
  action: 'rescue' | 'moveERC20' | 'moveNFT';
  steps: RescueStepResult[];
  authorizationAddress: Address;
  nonce: number;
  confirmation: TxConfirmationResult;
  cleanupTxHash?: Hex;
  cleanupError?: string;
}> {
  const viemChain = buildViemChain(params.chain);
  const transport = buildRpcTransport(params.chain.rpcUrl, params.chain, 15_000);
  const publicClient = createPublicClient({ chain: viemChain, transport });

  const sponsorAccount = privateKeyToAccount(params.sponsorPrivateKey);
  const compromisedAccount = privateKeyToAccount(params.compromisedPrivateKey);
  const testclaimAddr = getAddress(params.delegationContract);
  const recipientAddr = getAddress(params.safeRecipient);
  const referrerAddr = params.referrer ? getAddress(params.referrer) : TESTCLAIM_ZERO_ADDRESS;

  if (sponsorAccount.address.toLowerCase() === compromisedAccount.address.toLowerCase()) {
    throw new Error(
      'Sponsor wallet cannot be the same as the compromised wallet. Generate or import a separate sponsor wallet to pay gas.'
    );
  }
  if (recipientAddr.toLowerCase() === compromisedAccount.address.toLowerCase()) {
    throw new Error(TESTCLAIM_ERROR_MESSAGES.SelfRecipient);
  }

  // Deduplicate checksummed ERC-20 addresses
  const seenTokens = new Set<string>();
  const uniqueTokens: Address[] = [];
  for (const raw of params.tokens ?? []) {
    const addr = getAddress(raw);
    const key = addr.toLowerCase();
    if (!seenTokens.has(key) && addr !== TESTCLAIM_ZERO_ADDRESS) {
      seenTokens.add(key);
      uniqueTokens.push(addr);
    }
  }

  // Normalize NFT items with verified standard codes (1 = ERC-721, 2 = ERC-1155)
  const normalizedNfts: TestclaimNftItem[] = (params.nfts ?? []).map((item) => {
    const is1155 = item.standard === TESTCLAIM_STD_ERC1155;
    const standard = is1155 ? TESTCLAIM_STD_ERC1155 : TESTCLAIM_STD_ERC721;
    const amount = is1155 ? (item.amount > 0n ? item.amount : 1n) : 1n;
    return {
      token: getAddress(item.token),
      tokenId: item.tokenId,
      amount,
      standard,
    };
  });

  const hasClaimTarget = Boolean(
    params.claimTarget && params.claimTarget.toLowerCase() !== TESTCLAIM_ZERO_ADDRESS.toLowerCase()
  );
  const claimTargetAddr = hasClaimTarget ? getAddress(params.claimTarget!) : TESTCLAIM_ZERO_ADDRESS;
  const claimData: Hex = hasClaimTarget ? (params.claimData ?? '0x') : '0x';
  const claimValueWei =
    hasClaimTarget && params.claimValueEth && Number(params.claimValueEth) > 0
      ? parseEther(params.claimValueEth)
      : 0n;

  if (!hasClaimTarget && uniqueTokens.length === 0 && normalizedNfts.length === 0) {
    throw new Error('Provide a claim target contract, at least one ERC-20 token, or at least one NFT to rescue.');
  }

  const walletClient = createWalletClient({
    account: sponsorAccount,
    chain: viemChain,
    transport,
  });

  params.onStage?.('verifying', `Checking testclaimWeb on ${params.chain.name}...`);
  const verified = await verifyTestclaimContract({
    publicClient,
    testclaimAddress: testclaimAddr,
    compromisedAddress: compromisedAccount.address,
    sponsorAddress: sponsorAccount.address,
    chainName: params.chain.name,
  });

  const { maxFeePerGas, maxPriorityFeePerGas } = await resolveFeeParams(
    publicClient,
    params.gasMultiplier,
    params.customGasGwei
  );

  // Check if compromised wallet is already delegated to testclaimAddr
  const currentCode = await publicClient.getCode({ address: compromisedAccount.address });
  const expectedPrefix = `0xef0100${testclaimAddr.slice(2).toLowerCase()}`;
  let isDelegatedToTarget = (currentCode ?? '0x').toLowerCase() === expectedPrefix;
  let appliedDelegation = false;
  let lastAuthNonce = 0;

  const actions: Array<'rescue' | 'moveERC20' | 'moveNFT'> = hasClaimTarget
    ? ['rescue']
    : [
        ...(uniqueTokens.length > 0 ? (['moveERC20'] as const) : []),
        ...(normalizedNfts.length > 0 ? (['moveNFT'] as const) : []),
      ];

  const deadlineSeconds = params.deadlineSeconds ?? TESTCLAIM_DEFAULT_DEADLINE_SECONDS;
  const steps: RescueStepResult[] = [];
  let feeWallet = verified.feeWallet;

  try {
    for (let i = 0; i < actions.length; i++) {
      const action = actions[i];
      const nonce =
        i === 0
          ? verified.nonce
          : BigInt(
              await publicClient.readContract({
                address: testclaimAddr,
                abi: TESTCLAIM_ABI,
                functionName: 'getNonce',
                args: [compromisedAccount.address, sponsorAccount.address],
              })
            );
      if (i > 0) {
        feeWallet = getAddress(
          await publicClient.readContract({
            address: testclaimAddr,
            abi: TESTCLAIM_ABI,
            functionName: 'feeWallet',
          })
        );
      }

      const deadline = BigInt(Math.floor(Date.now() / 1000) + deadlineSeconds);
      params.onStage?.('signing', `Signing EIP-712 ${action} payload locally...`);

      let data: Hex;
      let txValue = 0n;

      if (action === 'rescue') {
        txValue = claimValueWei;
        const structHash = buildRescueStructHash({
          safeRecipient: recipientAddr,
          tokens: uniqueTokens,
          nfts: normalizedNfts,
          claimTarget: claimTargetAddr,
          claimData,
          claimValue: txValue,
          feeWallet,
          referrer: referrerAddr,
          testclaim: testclaimAddr,
          sponsor: sponsorAccount.address,
          nonce,
          deadline,
        });
        const signature = await signTestclaimDigest({
          privateKey: params.compromisedPrivateKey,
          accountAddress: compromisedAccount.address,
          chainId: params.chain.chainId,
          structHash,
        });
        data = encodeFunctionData({
          abi: TESTCLAIM_ABI,
          functionName: 'rescue',
          args: [
            compromisedAccount.address,
            {
              safeRecipient: recipientAddr,
              tokens: uniqueTokens,
              nfts: normalizedNfts,
              claimTarget: claimTargetAddr,
              claimData,
              referrer: referrerAddr,
              deadline,
            },
            signature,
          ],
        });
      } else if (action === 'moveERC20') {
        const structHash = buildMoveErc20StructHash({
          safeRecipient: recipientAddr,
          tokens: uniqueTokens,
          feeWallet,
          referrer: referrerAddr,
          testclaim: testclaimAddr,
          sponsor: sponsorAccount.address,
          nonce,
          deadline,
        });
        const signature = await signTestclaimDigest({
          privateKey: params.compromisedPrivateKey,
          accountAddress: compromisedAccount.address,
          chainId: params.chain.chainId,
          structHash,
        });
        data = encodeFunctionData({
          abi: TESTCLAIM_ABI,
          functionName: 'moveERC20',
          args: [
            compromisedAccount.address,
            recipientAddr,
            uniqueTokens,
            referrerAddr,
            deadline,
            signature,
          ],
        });
      } else {
        const structHash = buildMoveNftStructHash({
          safeRecipient: recipientAddr,
          nfts: normalizedNfts,
          referrer: referrerAddr,
          testclaim: testclaimAddr,
          sponsor: sponsorAccount.address,
          nonce,
          deadline,
        });
        const signature = await signTestclaimDigest({
          privateKey: params.compromisedPrivateKey,
          accountAddress: compromisedAccount.address,
          chainId: params.chain.chainId,
          structHash,
        });
        data = encodeFunctionData({
          abi: TESTCLAIM_ABI,
          functionName: 'moveNFT',
          args: [
            compromisedAccount.address,
            recipientAddr,
            normalizedNfts,
            referrerAddr,
            deadline,
            signature,
          ],
        });
      }

      // Attach EIP-7702 authorization only if not already delegated to testclaimAddr
      let authorizationList:
        | Awaited<ReturnType<typeof walletClient.signAuthorization>>[]
        | undefined;
      if (!isDelegatedToTarget) {
        const authNonce = await publicClient.getTransactionCount({
          address: compromisedAccount.address,
          blockTag: 'pending',
        });
        lastAuthNonce = authNonce;
        const auth = await walletClient.signAuthorization({
          account: compromisedAccount,
          contractAddress: testclaimAddr,
          chainId: params.chain.chainId,
          nonce: authNonce,
        });
        authorizationList = [auth];
      }

      // Pre-flight simulation via estimateGas to catch contract reverts before spending gas
      params.onStage?.('simulating', `Simulating ${action} on ${params.chain.name}...`);
      let estimatedGas: bigint;
      try {
        estimatedGas = await publicClient.estimateGas({
          account: sponsorAccount,
          to: testclaimAddr,
          data,
          value: txValue,
          ...(authorizationList ? { authorizationList } : {}),
        });
      } catch (simErr) {
        throw new Error(decodeTestclaimError(simErr));
      }

      const gasLimit = (estimatedGas * 120n) / 100n + 10_000n;
      const sponsorBalance = await publicClient.getBalance({ address: sponsorAccount.address });
      const requiredWei = txValue + gasLimit * maxFeePerGas;
      if (sponsorBalance < requiredWei) {
        throw new Error(
          `Insufficient sponsor balance. Need ~${formatEther(requiredWei)} ${params.chain.nativeSymbol} (value + gas), have ${formatEther(sponsorBalance)} ${params.chain.nativeSymbol}.`
        );
      }

      params.onStage?.('broadcasting', `Broadcasting ${action} transaction...`);
      const txHash = await walletClient.sendTransaction({
        account: sponsorAccount,
        to: testclaimAddr,
        data,
        value: txValue,
        gas: gasLimit,
        maxFeePerGas,
        maxPriorityFeePerGas,
        ...(authorizationList ? { authorizationList } : {}),
      });

      if (authorizationList) {
        appliedDelegation = true;
        isDelegatedToTarget = true;
      }

      params.onBroadcast?.(txHash, action);
      params.onStage?.('confirming', `Waiting for block confirmation (${action})...`);
      const confirmation = await waitForTxConfirmation(params.chain, txHash);
      steps.push({ action, txHash, confirmation });

      if (confirmation.status === 'reverted') {
        break;
      }
    }
  } catch (loopErr) {
    if ((params.clearDelegationAfter ?? true) && appliedDelegation) {
      params.onStage?.('cleaning', 'Clearing temporary EIP-7702 delegation...');
      try {
        await clearEip7702Delegation({
          chain: params.chain,
          sponsorPrivateKey: params.sponsorPrivateKey,
          compromisedPrivateKey: params.compromisedPrivateKey,
          gasMultiplier: params.gasMultiplier,
          customGasGwei: params.customGasGwei,
        });
      } catch {
        // Preserve original error
      }
    }
    throw loopErr;
  }

  let cleanupTxHash: Hex | undefined;
  let cleanupError: string | undefined;
  if ((params.clearDelegationAfter ?? true) && appliedDelegation) {
    params.onStage?.('cleaning', 'Clearing temporary EIP-7702 delegation...');
    try {
      const cleanup = await clearEip7702Delegation({
        chain: params.chain,
        sponsorPrivateKey: params.sponsorPrivateKey,
        compromisedPrivateKey: params.compromisedPrivateKey,
        gasMultiplier: params.gasMultiplier,
        customGasGwei: params.customGasGwei,
      });
      cleanupTxHash = cleanup.txHash;
    } catch (cleanErr) {
      cleanupError = decodeTestclaimError(cleanErr);
    }
  }

  const finalStep = steps[steps.length - 1];
  return {
    txHash: finalStep.txHash,
    action: finalStep.action,
    steps,
    authorizationAddress: testclaimAddr,
    nonce: lastAuthNonce,
    confirmation: finalStep.confirmation,
    cleanupTxHash,
    cleanupError,
  };
}

export async function withdrawSponsorGas(params: {
  chain: EvmChainConfig;
  sponsorPrivateKey: Hex;
  recipient: Address;
  amountEth: string | 'max';
  gasMultiplier: number;
  onBroadcast?: (txHash: Hex) => void;
}): Promise<{ txHash: Hex; sentWei: bigint; confirmation: TxConfirmationResult }> {
  const viemChain = buildViemChain(params.chain);
  const transport = buildRpcTransport(params.chain.rpcUrl, params.chain, 15_000);
  const publicClient = createPublicClient({
    chain: viemChain,
    transport,
  });
  const sponsorAccount = privateKeyToAccount(params.sponsorPrivateKey);
  const walletClient = createWalletClient({
    account: sponsorAccount,
    chain: viemChain,
    transport,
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

  params.onBroadcast?.(txHash);
  const confirmation = await waitForTxConfirmation(params.chain, txHash);

  return { txHash, sentWei: sendWei, confirmation };
}
