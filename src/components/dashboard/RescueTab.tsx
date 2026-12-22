import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  DELEGATION_CONTRACT_ADDRESS,
  EVM_CHAINS,
  RESCUE_FEE_PERCENT,
  getExplorerTxUrl,
  type EvmChainConfig,
} from '../../lib/chains';
import {
  calculateRescueFeeSplit,
  formatCountdown,
  formatTokenAmount,
  isValidAddress,
  isValidHexData,
  isValidRpcUrl,
  normalizeHexData,
  normalizePrivateKey,
  truncateAddress,
  type RescueHistoryItem,
  type ScheduledRescueItem,
  type SponsorWalletRecord,
} from '../../lib/evmUtils';
import {
  TESTCLAIM_STD_ERC1155,
  TESTCLAIM_STD_ERC721,
  TESTCLAIM_ZERO_ADDRESS,
  type TestclaimNftItem,
} from '../../lib/testclaimAbi';
import {
  checkChainRpcSupport,
  decodeTestclaimError,
  deriveAddressFromPrivateKey,
  executeSponsoredEip7702Rescue,
  fetchErc20Info,
  fetchGasPrice,
  inspectAddressBytecode,
  type RescueStage,
  type TxConfirmationStatus,
} from '../../lib/evmClient';
import { CopyButton } from '../CopyButton';

type RescueOperation =
  | 'claim_transfer'
  | 'transfer_tokens'
  | 'rescue_nfts'
  | 'contract_interaction';

interface TokenRow {
  id: string;
  address: string;
  amount: string;
  symbol?: string;
  decimals?: number;
  balanceLabel?: string;
  loading?: boolean;
}

interface NftRow {
  id: string;
  standard: 'erc721' | 'erc1155';
  contract: string;
  tokenId: string;
  quantity: string;
}

interface RescueTabProps {
  sponsor: SponsorWalletRecord | null;
  selectedChain: EvmChainConfig;
  onSelectChain: (chain: EvmChainConfig) => void;
  delegationContract: string;
  onChangeDelegationContract: (addr: string) => void;
  customRpcInitial?: string;
  scheduledRescues: ScheduledRescueItem[];
  onAddScheduled: (item: ScheduledRescueItem) => void;
  onRemoveScheduled: (id: string) => void;
  onAddHistory: (item: RescueHistoryItem) => void;
  onGoToGenerate: () => void;
  onNotify: (tone: 'success' | 'error' | 'info', message: string) => void;
}

const OPERATIONS: Array<{ id: RescueOperation; label: string }> = [
  { id: 'claim_transfer', label: 'Claim & Transfer' },
  { id: 'transfer_tokens', label: 'Transfer Tokens' },
  { id: 'rescue_nfts', label: 'Rescue NFTs' },
  { id: 'contract_interaction', label: 'Contract Interaction' },
];

export function RescueTab({
  sponsor,
  selectedChain,
  onSelectChain,
  delegationContract,
  onChangeDelegationContract,
  customRpcInitial,
  scheduledRescues,
  onAddScheduled,
  onRemoveScheduled,
  onAddHistory,
  onGoToGenerate,
  onNotify,
}: RescueTabProps) {
  const [operation, setOperation] = useState<RescueOperation>('claim_transfer');
  const [useCustomChain, setUseCustomChain] = useState(Boolean(customRpcInitial));
  const [customRpcUrl, setCustomRpcUrl] = useState(customRpcInitial ?? '');
  const [customChainId, setCustomChainId] = useState<number>(1);
  const [customChainName, setCustomChainName] = useState('Custom EVM');
  const [customNativeSymbol, setCustomNativeSymbol] = useState('ETH');
  const [customExplorerUrl, setCustomExplorerUrl] = useState('');
  const [checkingCustomRpc, setCheckingCustomRpc] = useState(false);

  const [editContractOpen, setEditContractOpen] = useState(false);
  const [contractDraft, setContractDraft] = useState(delegationContract);
  const [checkingContract, setCheckingContract] = useState(false);
  const [contractCheckNote, setContractCheckNote] = useState('');

  const [compromisedKey, setCompromisedKey] = useState('');
  const [showCompKey, setShowCompKey] = useState(false);
  const [safeRecipient, setSafeRecipient] = useState('');

  // Claim / Contract call inputs
  const [targetContract, setTargetContract] = useState('');
  const [calldataHex, setCalldataHex] = useState('');
  const [txValueEth, setTxValueEth] = useState('0');
  const [assetKind, setAssetKind] = useState<'erc20' | 'native'>('erc20');

  // Token rows (Transfer Tokens & Claim sweep list)
  const [tokens, setTokens] = useState<TokenRow[]>([
    { id: 'tok-1', address: '', amount: '' },
  ]);

  // NFT rows
  const [nftMode, setNftMode] = useState<'transfer' | 'mint_transfer'>('transfer');
  const [nfts, setNfts] = useState<NftRow[]>([
    { id: 'nft-1', standard: 'erc721', contract: '', tokenId: '', quantity: '1' },
  ]);

  // Gas controls
  const [gasPreset, setGasPreset] = useState<'normal' | 'fast' | 'turbo' | 'custom'>('normal');
  const [customGasGwei, setCustomGasGwei] = useState('');
  const [liveGasGwei, setLiveGasGwei] = useState<string | null>(null);

  // Schedule
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleDatetime, setScheduleDatetime] = useState('');
  const [scheduleNotes, setScheduleNotes] = useState('');
  const [nowTick, setNowTick] = useState(Date.now());

  // Referrer & EIP-7702 cleanup
  const [referrerAddress, setReferrerAddress] = useState(() => {
    if (typeof window === 'undefined') return '';
    try {
      const searchRef = new URLSearchParams(window.location.search).get('ref') ?? '';
      const hashParts = window.location.hash.split('?');
      const hashRef = hashParts[1] ? new URLSearchParams(hashParts[1]).get('ref') ?? '' : '';
      const candidate = (searchRef || hashRef).trim();
      return isValidAddress(candidate) ? candidate : '';
    } catch {
      return '';
    }
  });
  const [clearDelegationAfter, setClearDelegationAfter] = useState(true);

  // Execution & preview
  const [formError, setFormError] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [stageLabel, setStageLabel] = useState('');
  const [txResult, setTxResult] = useState<{
    hash: string;
    explorer: string;
    action?: 'rescue' | 'moveERC20' | 'moveNFT';
    status: 'confirming' | TxConfirmationStatus;
    blockNumber?: string;
    reason?: string;
    cleanupTxHash?: string;
    cleanupExplorer?: string;
    cleanupError?: string;
  } | null>(null);
  const [walletDelegationNote, setWalletDelegationNote] = useState('');

  const activeChain: EvmChainConfig = useCustomChain
    ? {
        id: 'custom',
        chainId: customChainId,
        name: customChainName || 'Custom EVM',
        shortName: customNativeSymbol || 'ETH',
        nativeSymbol: customNativeSymbol || 'ETH',
        nativeDecimals: 18,
        rpcUrl: customRpcUrl.trim(),
        fallbackRpcUrls: [],
        explorerUrl: isValidRpcUrl(customExplorerUrl) ? customExplorerUrl.trim() : '',
        accentColor: '#00A89D',
        eip7702Supported: true,
        isCustom: true,
      }
    : selectedChain;

  const derivedCompromised = deriveAddressFromPrivateKey(compromisedKey);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!activeChain.rpcUrl || !isValidRpcUrl(activeChain.rpcUrl)) return;
    let active = true;
    fetchGasPrice(activeChain.rpcUrl, activeChain)
      .then((res) => {
        if (active) setLiveGasGwei(Number(res.gwei).toFixed(3));
      })
      .catch(() => {
        if (active) setLiveGasGwei(null);
      });
    return () => {
      active = false;
    };
  }, [activeChain.rpcUrl, activeChain.chainId]);

  if (!sponsor) {
    return (
      <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-900 p-8 sm:p-10">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900 dark:text-white">
          Sponsor Wallet Required
        </h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Generate a sponsor wallet first on the Generate tab and fund it with native gas fees before configuring your EIP-7702 rescue.
        </p>
        <button
          type="button"
          onClick={onGoToGenerate}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-md bg-navy-900 dark:bg-teal-500 px-5 text-sm font-semibold text-white dark:text-navy-950 hover:bg-navy-800 dark:hover:bg-teal-400 transition-colors cursor-pointer"
        >
          <span>Generate Sponsor Wallet</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </section>
    );
  }

  const gasMultiplier =
    gasPreset === 'fast' ? 1.25 : gasPreset === 'turbo' ? 1.5 : 1.0;

  const handleCheckCustomRpc = async () => {
    setFormError('');
    if (!isValidRpcUrl(customRpcUrl)) {
      setFormError('Enter a valid http:// or https:// custom RPC URL.');
      return;
    }
    setCheckingCustomRpc(true);
    try {
      const info = await checkChainRpcSupport(customRpcUrl.trim());
      setCustomChainId(info.chainId);
      setLiveGasGwei(Number(info.gasPriceGwei).toFixed(3));
      onNotify('success', `Connected to custom RPC (Chain ID ${info.chainId}).`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to connect to custom RPC.');
    } finally {
      setCheckingCustomRpc(false);
    }
  };

  const handleVerifyDelegationContract = async () => {
    setContractCheckNote('');
    if (!isValidAddress(delegationContract)) {
      setContractCheckNote('Invalid delegation contract address.');
      return;
    }
    setCheckingContract(true);
    try {
      const info = await inspectAddressBytecode(
        activeChain.rpcUrl,
        delegationContract as `0x${string}`,
        activeChain
      );
      if (info.hasCode) {
        setContractCheckNote(
          `Verified bytecode on ${activeChain.name} (${info.bytecodeLength.toLocaleString()} bytes).`
        );
      } else {
        setContractCheckNote(
          `No bytecode deployed at this address on ${activeChain.name} yet.`
        );
      }
    } catch {
      setContractCheckNote(`Could not inspect ${activeChain.name} RPC.`);
    } finally {
      setCheckingContract(false);
    }
  };

  const handleCheckCompromisedDelegation = async () => {
    if (!derivedCompromised) return;
    setWalletDelegationNote('Checking EIP-7702 status...');
    try {
      const info = await inspectAddressBytecode(
        activeChain.rpcUrl,
        derivedCompromised,
        activeChain
      );
      if (info.isDelegated) {
        setWalletDelegationNote(
          info.matchesAutosweeper
            ? 'Already delegated to Autosweeper contract.'
            : `Warning: already delegated to ${truncateAddress(info.delegateAddress ?? '')}.`
        );
      } else {
        setWalletDelegationNote('No existing EIP-7702 delegation on this network.');
      }
    } catch {
      setWalletDelegationNote('Could not read delegation status from RPC.');
    }
  };

  const handleReadTokenBalance = async (rowId: string) => {
    const row = tokens.find((t) => t.id === rowId);
    if (!row || !isValidAddress(row.address) || !derivedCompromised) {
      setFormError('Enter both a valid compromised private key and ERC-20 token address to check balance.');
      return;
    }
    setFormError('');
    setTokens((prev) => prev.map((t) => (t.id === rowId ? { ...t, loading: true } : t)));
    try {
      const info = await fetchErc20Info(
        activeChain.rpcUrl,
        row.address.trim() as `0x${string}`,
        derivedCompromised,
        activeChain
      );
      const formatted = formatTokenAmount(info.balanceRaw, info.decimals, 6);
      setTokens((prev) =>
        prev.map((t) =>
          t.id === rowId
            ? {
                ...t,
                loading: false,
                symbol: info.symbol,
                decimals: info.decimals,
                balanceLabel: `${formatted} ${info.symbol}`,
                amount: t.amount || formatted,
              }
            : t
        )
      );
    } catch {
      setTokens((prev) =>
        prev.map((t) =>
          t.id === rowId
            ? { ...t, loading: false, balanceLabel: 'Read failed' }
            : t
        )
      );
    }
  };

  const validateRescueForm = (): string | null => {
    const normKey = normalizePrivateKey(compromisedKey);
    if (!normKey) {
      return 'Enter a valid 64-character compromised wallet private key.';
    }
    const compAddr = deriveAddressFromPrivateKey(normKey);
    if (compAddr && compAddr.toLowerCase() === sponsor.address.toLowerCase()) {
      return 'Sponsor wallet cannot be the same as the compromised wallet. Use a separate wallet to pay gas.';
    }
    if (!isValidAddress(safeRecipient)) {
      return 'Enter a valid 0x safe recipient wallet address.';
    }
    if (compAddr && safeRecipient.trim().toLowerCase() === compAddr.toLowerCase()) {
      return 'Safe recipient cannot be the same as the compromised wallet.';
    }
    if (!isValidAddress(delegationContract)) {
      return 'Delegation contract address is invalid.';
    }
    if (referrerAddress.trim() !== '' && !isValidAddress(referrerAddress)) {
      return 'Optional referrer address must be a valid 0x EVM address.';
    }
    if (useCustomChain && !isValidRpcUrl(customRpcUrl)) {
      return 'Enter a valid custom chain RPC URL.';
    }
    if (operation === 'claim_transfer' || operation === 'contract_interaction') {
      if (!isValidAddress(targetContract)) {
        return 'Enter a valid 0x target contract address.';
      }
      if (!isValidHexData(calldataHex)) {
        return 'Enter valid even-length hexadecimal calldata (0x...).';
      }
    }
    if (operation === 'transfer_tokens') {
      if (assetKind === 'native') {
        return `testclaimWeb moveERC20 sweeps ERC-20 token addresses only. To execute a native ${activeChain.nativeSymbol} call, use Contract Interaction or Claim & Transfer.`;
      }
      const hasValid = tokens.some((t) => isValidAddress(t.address));
      if (!hasValid) return 'Add at least one valid ERC-20 token contract address.';
    }
    if (operation === 'rescue_nfts') {
      if (nftMode === 'mint_transfer') {
        if (!isValidAddress(targetContract)) return 'Enter a valid NFT mint contract address.';
        if (!isValidHexData(calldataHex)) return 'Enter valid mint hex calldata (0x...).';
      } else {
        const validNfts = nfts.filter((n) => isValidAddress(n.contract) && n.tokenId.trim() !== '');
        if (validNfts.length === 0) {
          return 'Add at least one NFT contract address and token ID.';
        }
        for (const nft of validNfts) {
          try {
            const parsedId = BigInt(nft.tokenId.trim());
            if (parsedId < 0n) return 'NFT token ID must be a non-negative integer.';
            if (nft.standard === 'erc1155') {
              const parsedQty = BigInt((nft.quantity || '1').trim());
              if (parsedQty <= 0n) return 'ERC-1155 quantity must be at least 1.';
            }
          } catch {
            return 'NFT token ID and quantity must be valid integers.';
          }
        }
      }
    }
    return null;
  };

  const handleOpenPreview = () => {
    const err = validateRescueForm();
    if (err) {
      setFormError(err);
      return;
    }
    setFormError('');
    setPreviewOpen(true);
  };

  const handleScheduleRescue = () => {
    const err = validateRescueForm();
    if (err) {
      setFormError(err);
      return;
    }
    if (!scheduleDatetime) {
      setFormError('Choose a target date and time to schedule this rescue.');
      return;
    }
    const targetMs = new Date(scheduleDatetime).getTime();
    if (Number.isNaN(targetMs) || targetMs <= Date.now()) {
      setFormError('Scheduled execution time must be in the future.');
      return;
    }
    setFormError('');
    onAddScheduled({
      id: `sch-${Date.now()}`,
      createdAt: Date.now(),
      executeAtMs: targetMs,
      chainId: activeChain.id,
      chainName: activeChain.name,
      operation,
      targetContract: targetContract || tokens[0]?.address || nfts[0]?.contract || delegationContract,
      recipientAddress: safeRecipient.trim(),
      calldataPreview: calldataHex.trim().slice(0, 18) || 'batch-transfer',
      notes: scheduleNotes.trim(),
    });
    setScheduleEnabled(false);
    setScheduleDatetime('');
    setScheduleNotes('');
    onNotify('success', `Rescue scheduled on ${activeChain.name}.`);
  };

  const stageToText = (stage: RescueStage, detail?: string): string => {
    if (detail) return detail;
    switch (stage) {
      case 'verifying':
        return 'Verifying testclaimWeb contract...';
      case 'signing':
        return 'Signing EIP-712 payload...';
      case 'simulating':
        return 'Simulating transaction...';
      case 'broadcasting':
        return 'Broadcasting transaction...';
      case 'confirming':
        return 'Waiting for block confirmation...';
      case 'cleaning':
        return 'Clearing EIP-7702 delegation...';
    }
  };

  const validTokenAddresses =
    (operation === 'claim_transfer' || operation === 'transfer_tokens') && assetKind === 'erc20'
      ? tokens
          .map((t) => t.address.trim())
          .filter((addr): addr is `0x${string}` => isValidAddress(addr))
      : [];

  const validNftItems: TestclaimNftItem[] =
    operation === 'rescue_nfts' && nftMode === 'transfer'
      ? nfts
          .filter((n) => isValidAddress(n.contract) && n.tokenId.trim() !== '')
          .map((n) => {
            const is1155 = n.standard === 'erc1155';
            let tokenId = 0n;
            let amount = 1n;
            try {
              tokenId = BigInt(n.tokenId.trim());
              amount = is1155 ? BigInt((n.quantity || '1').trim()) : 1n;
            } catch {
              // Caught by validateRescueForm before execution
            }
            return {
              token: n.contract.trim() as `0x${string}`,
              tokenId,
              amount,
              standard: is1155 ? TESTCLAIM_STD_ERC1155 : TESTCLAIM_STD_ERC721,
            };
          })
      : [];

  const usesClaimTarget =
    operation === 'claim_transfer' ||
    operation === 'contract_interaction' ||
    (operation === 'rescue_nfts' && nftMode === 'mint_transfer');

  const resolvedMethodName: 'rescue' | 'moveERC20' | 'moveNFT' = usesClaimTarget
    ? 'rescue'
    : operation === 'rescue_nfts'
      ? 'moveNFT'
      : 'moveERC20';

  const handleExecuteRescue = async () => {
    const err = validateRescueForm();
    if (err) {
      setFormError(err);
      setPreviewOpen(false);
      return;
    }

    const normCompKey = normalizePrivateKey(compromisedKey)!;
    const claimTargetAddr = usesClaimTarget
      ? (targetContract.trim() as `0x${string}`)
      : undefined;
    const claimDataHex = usesClaimTarget ? (normalizeHexData(calldataHex) ?? '0x') : undefined;
    const referrerAddr = isValidAddress(referrerAddress)
      ? (referrerAddress.trim() as `0x${string}`)
      : TESTCLAIM_ZERO_ADDRESS;

    setExecuting(true);
    setStageLabel('Verifying testclaimWeb contract...');
    setFormError('');
    setTxResult(null);

    try {
      const res = await executeSponsoredEip7702Rescue({
        chain: activeChain,
        sponsorPrivateKey: sponsor.privateKey,
        compromisedPrivateKey: normCompKey,
        delegationContract: delegationContract as `0x${string}`,
        safeRecipient: safeRecipient.trim() as `0x${string}`,
        tokens: validTokenAddresses,
        nfts: validNftItems,
        claimTarget: claimTargetAddr,
        claimData: claimDataHex,
        claimValueEth: usesClaimTarget ? txValueEth : '0',
        referrer: referrerAddr,
        clearDelegationAfter,
        gasMultiplier,
        customGasGwei: gasPreset === 'custom' ? customGasGwei : undefined,
        onStage: (stage, detail) => {
          setStageLabel(stageToText(stage, detail));
        },
        onBroadcast: (hash, action) => {
          const explorer = activeChain.explorerUrl
            ? getExplorerTxUrl(activeChain.explorerUrl, hash)
            : '';
          setPreviewOpen(false);
          setTxResult({ hash, explorer, action, status: 'confirming' });
          onNotify('info', `Broadcast ${action} on ${activeChain.name}. Waiting for block confirmation...`);
        },
      });

      const explorer = activeChain.explorerUrl
        ? getExplorerTxUrl(activeChain.explorerUrl, res.txHash)
        : '';
      const cleanupExplorer =
        res.cleanupTxHash && activeChain.explorerUrl
          ? getExplorerTxUrl(activeChain.explorerUrl, res.cleanupTxHash)
          : undefined;
      const conf = res.confirmation;
      setTxResult({
        hash: res.txHash,
        explorer,
        action: res.action,
        status: conf.status,
        blockNumber: conf.blockNumber?.toString(),
        reason: conf.reason,
        cleanupTxHash: res.cleanupTxHash,
        cleanupExplorer,
        cleanupError: res.cleanupError,
      });
      setPreviewOpen(false);
      onAddHistory({
        id: `res-${Date.now()}`,
        timestamp: Date.now(),
        chainId: activeChain.chainId,
        chainName: activeChain.name,
        operation,
        delegationContract,
        compromisedAddress: derivedCompromised ?? undefined,
        recipientAddress: safeRecipient.trim(),
        status: conf.status === 'reverted' ? 'failed' : 'submitted',
        txHash: res.txHash,
        explorerUrl: explorer || undefined,
        summary:
          conf.status === 'confirmed'
            ? `${res.action} confirmed in block #${conf.blockNumber?.toString()}`
            : conf.status === 'reverted'
              ? `${res.action} reverted in block #${conf.blockNumber?.toString()}`
              : `${res.action} pending confirmation on RPC`,
      });
      if (conf.status === 'confirmed') {
        onNotify(
          'success',
          `${res.action} confirmed in block #${conf.blockNumber?.toString()} on ${activeChain.name}.`
        );
      } else if (conf.status === 'reverted') {
        onNotify('error', conf.reason ?? 'Transaction reverted on-chain.');
      } else {
        onNotify('info', conf.reason ?? 'Transaction still pending confirmation.');
      }
    } catch (e) {
      const msg = decodeTestclaimError(e);
      setFormError(msg);
      setPreviewOpen(false);
      onAddHistory({
        id: `res-${Date.now()}`,
        timestamp: Date.now(),
        chainId: activeChain.chainId,
        chainName: activeChain.name,
        operation,
        delegationContract,
        compromisedAddress: derivedCompromised ?? undefined,
        recipientAddress: safeRecipient.trim(),
        status: 'failed',
        summary: msg.slice(0, 100),
      });
      onNotify('error', msg);
    } finally {
      setExecuting(false);
      setStageLabel('');
    }
  };

  const sampleTokenAmount = Number(tokens[0]?.amount || '0');
  const previewFee = calculateRescueFeeSplit(
    Number.isFinite(sampleTokenAmount) ? sampleTokenAmount : 0,
    operation === 'rescue_nfts' ? 'nft' : 'token'
  );

  return (
    <div className="space-y-6">
      {/* Delegation contract banner */}
      <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-900 p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              <p className="text-xs font-semibold text-navy-900 dark:text-white">
                EIP-7702 Delegation Contract
              </p>
              {delegationContract.toLowerCase() === DELEGATION_CONTRACT_ADDRESS.toLowerCase() && (
                <span className="text-xs text-teal-600 dark:text-teal-400">· Default</span>
              )}
            </div>
            {!editContractOpen ? (
              <code className="block font-mono text-xs sm:text-sm text-navy-900 dark:text-teal-300 break-all">
                {delegationContract}
              </code>
            ) : (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  type="text"
                  value={contractDraft}
                  onChange={(e) => setContractDraft(e.target.value)}
                  aria-label="Custom delegation contract address"
                  className="h-9 w-full sm:w-96 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3 font-mono text-xs text-navy-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!isValidAddress(contractDraft)) {
                      setContractCheckNote('Enter a valid 0x address.');
                      return;
                    }
                    onChangeDelegationContract(contractDraft.trim());
                    setEditContractOpen(false);
                    onNotify('info', 'Delegation contract updated locally.');
                  }}
                  className="h-9 rounded-md bg-teal-600 px-3 text-xs font-semibold text-white cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setContractDraft(DELEGATION_CONTRACT_ADDRESS);
                    onChangeDelegationContract(DELEGATION_CONTRACT_ADDRESS);
                    setEditContractOpen(false);
                  }}
                  className="h-9 rounded-md border border-slate-300 dark:border-navy-700 px-3 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Reset default
                </button>
              </div>
            )}
            {contractCheckNote && (
              <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">{contractCheckNote}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <CopyButton value={delegationContract} label="Copy" />
            <button
              type="button"
              onClick={handleVerifyDelegationContract}
              disabled={checkingContract}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-3 text-xs font-medium text-navy-900 dark:text-slate-100 hover:border-teal-500 transition-colors cursor-pointer"
            >
              {checkingContract && <Loader2 className="h-3 w-3 animate-spin" />}
              <span>Check bytecode</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setContractDraft(delegationContract);
                setEditContractOpen((v) => !v);
              }}
              className="inline-flex h-8 items-center rounded-md border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-3 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-teal-500 transition-colors cursor-pointer"
            >
              {editContractOpen ? 'Cancel' : 'Change'}
            </button>
          </div>
        </div>
      </section>

      {/* Main Rescue Configurator */}
      <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6 sm:p-8 space-y-6">
        {/* Operation Selector */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Operation mode
          </p>
          <div
            role="tablist"
            aria-label="Rescue operation mode"
            className="grid grid-cols-2 lg:grid-cols-4 gap-1 rounded-lg bg-slate-100 dark:bg-navy-950 p-1"
          >
            {OPERATIONS.map((op) => {
              const active = operation === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setOperation(op.id);
                    setFormError('');
                  }}
                  className={`rounded-md px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                    active
                      ? 'bg-navy-900 dark:bg-teal-500 text-white dark:text-navy-950'
                      : 'text-slate-600 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white'
                  }`}
                >
                  {op.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Network selector + Custom Chain */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="rescue-chain-select"
              className="text-sm font-medium text-navy-900 dark:text-slate-200"
            >
              EVM Network
            </label>
            <button
              type="button"
              onClick={() => setUseCustomChain((v) => !v)}
              className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
            >
              {useCustomChain ? 'Use preset EVM chain' : 'Use Custom Chain RPC'}
            </button>
          </div>

          {!useCustomChain ? (
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                id="rescue-chain-select"
                value={selectedChain.id}
                onChange={(e) => {
                  const found = EVM_CHAINS.find((c) => c.id === e.target.value);
                  if (found) onSelectChain(found);
                }}
                className="h-11 flex-1 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3 text-sm text-navy-900 dark:text-slate-100"
              >
                {EVM_CHAINS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Chain ID {c.chainId} · {c.nativeSymbol})
                  </option>
                ))}
              </select>
              <div className="flex h-11 items-center rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 px-4 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap shrink-0">
                Gas: {liveGasGwei ? `${liveGasGwei} gwei` : '—'}
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-12 rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 p-4">
              <div className="sm:col-span-6 space-y-1">
                <label className="text-xs text-slate-500 dark:text-slate-400">RPC URL</label>
                <input
                  type="url"
                  value={customRpcUrl}
                  onChange={(e) => setCustomRpcUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-10 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 font-mono text-xs text-navy-900 dark:text-slate-100"
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs text-slate-500 dark:text-slate-400">Chain ID</label>
                <input
                  type="number"
                  value={customChainId}
                  onChange={(e) => setCustomChainId(Number(e.target.value) || 1)}
                  className="h-10 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 font-mono text-xs text-navy-900 dark:text-slate-100 tabular-nums"
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs text-slate-500 dark:text-slate-400">Symbol</label>
                <input
                  type="text"
                  value={customNativeSymbol}
                  onChange={(e) => setCustomNativeSymbol(e.target.value.toUpperCase())}
                  placeholder="ETH"
                  className="h-10 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 font-mono text-xs text-navy-900 dark:text-slate-100"
                />
              </div>
              <div className="sm:col-span-2 flex items-end">
                <button
                  type="button"
                  onClick={handleCheckCustomRpc}
                  disabled={checkingCustomRpc}
                  className="inline-flex h-10 w-full items-center justify-center gap-1 rounded-md bg-navy-900 dark:bg-teal-500 px-3 text-xs font-semibold text-white dark:text-navy-950 cursor-pointer"
                >
                  {checkingCustomRpc && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Detect</span>
                </button>
              </div>
              <div className="sm:col-span-12 space-y-1">
                <label className="text-xs text-slate-500 dark:text-slate-400">
                  Block Explorer URL (optional)
                </label>
                <input
                  type="url"
                  value={customExplorerUrl}
                  onChange={(e) => setCustomExplorerUrl(e.target.value)}
                  placeholder="https://explorer.example.com"
                  className="h-10 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 font-mono text-xs text-navy-900 dark:text-slate-100"
                />
              </div>
            </div>
          )}
        </div>

        {/* Compromised Key & Safe Recipient */}
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="compromised-pk"
              className="block text-sm font-medium text-navy-900 dark:text-slate-200"
            >
              Compromised Wallet Private Key
            </label>
            <div className="relative">
              <input
                id="compromised-pk"
                type={showCompKey ? 'text' : 'password'}
                value={compromisedKey}
                onChange={(e) => {
                  setCompromisedKey(e.target.value);
                  setWalletDelegationNote('');
                }}
                placeholder="0x... (stays strictly in your browser)"
                autoComplete="off"
                className="h-11 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 pl-3.5 pr-11 font-mono text-xs text-navy-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowCompKey((v) => !v)}
                aria-label={showCompKey ? 'Hide compromised private key' : 'Reveal compromised private key'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-navy-900 dark:hover:text-white cursor-pointer"
              >
                {showCompKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {derivedCompromised && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-teal-700 dark:text-teal-400">
                  Address: {truncateAddress(derivedCompromised, 8, 6)}
                </span>
                <button
                  type="button"
                  onClick={handleCheckCompromisedDelegation}
                  className="font-medium text-slate-600 dark:text-slate-300 underline cursor-pointer"
                >
                  Check EIP-7702 status
                </button>
              </div>
            )}
            {walletDelegationNote && (
              <p className="text-xs text-slate-600 dark:text-slate-300">{walletDelegationNote}</p>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="safe-recipient"
              className="block text-sm font-medium text-navy-900 dark:text-slate-200"
            >
              Safe Recipient Wallet Address
            </label>
            <input
              id="safe-recipient"
              type="text"
              value={safeRecipient}
              onChange={(e) => setSafeRecipient(e.target.value)}
              placeholder="0x... (clean hardware or personal wallet)"
              className="h-11 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3.5 font-mono text-xs text-navy-900 dark:text-slate-100"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All rescued tokens, coins, or NFTs are sent directly here.
            </p>
          </div>
        </div>

        {/* Operation-specific fields */}
        {(operation === 'claim_transfer' || operation === 'contract_interaction') && (
          <div className="space-y-4 border-t border-slate-200 dark:border-navy-800 pt-5">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="md:col-span-2 space-y-2">
                <label
                  htmlFor="target-contract"
                  className="block text-sm font-medium text-navy-900 dark:text-slate-200"
                >
                  {operation === 'claim_transfer'
                    ? 'Airdrop / Claim Contract Address'
                    : 'Target Smart Contract Address'}
                </label>
                <input
                  id="target-contract"
                  type="text"
                  value={targetContract}
                  onChange={(e) => setTargetContract(e.target.value)}
                  placeholder="0x..."
                  className="h-11 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3.5 font-mono text-xs text-navy-900 dark:text-slate-100"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="tx-value-eth"
                  className="block text-sm font-medium text-navy-900 dark:text-slate-200"
                >
                  Native Value ({activeChain.nativeSymbol})
                </label>
                <input
                  id="tx-value-eth"
                  type="text"
                  inputMode="decimal"
                  value={txValueEth}
                  onChange={(e) => setTxValueEth(e.target.value)}
                  placeholder="0"
                  className="h-11 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3.5 font-mono text-xs text-navy-900 dark:text-slate-100 tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="calldata-hex"
                className="block text-sm font-medium text-navy-900 dark:text-slate-200"
              >
                {operation === 'claim_transfer'
                  ? 'Claim Transaction Hex Data (calldata)'
                  : 'Function Calldata (Hex)'}
              </label>
              <textarea
                id="calldata-hex"
                rows={4}
                value={calldataHex}
                onChange={(e) => setCalldataHex(e.target.value)}
                placeholder="0x..."
                className="w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 p-3.5 font-mono text-xs text-navy-900 dark:text-slate-100"
              />
            </div>
          </div>
        )}

        {(operation === 'transfer_tokens' || operation === 'claim_transfer') && (
          <div className="space-y-3 border-t border-slate-200 dark:border-navy-800 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-navy-900 dark:text-slate-200">
                {operation === 'claim_transfer'
                  ? 'Tokens to sweep after claim (optional)'
                  : 'Tokens to transfer'}
              </p>

              <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-navy-950 p-1">
                <button
                  type="button"
                  onClick={() => setAssetKind('erc20')}
                  className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                    assetKind === 'erc20'
                      ? 'bg-white dark:bg-navy-800 text-navy-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  ERC-20
                </button>
                <button
                  type="button"
                  onClick={() => setAssetKind('native')}
                  className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                    assetKind === 'native'
                      ? 'bg-white dark:bg-navy-800 text-navy-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Native {activeChain.nativeSymbol}
                </button>
              </div>
            </div>

            {assetKind === 'erc20' ? (
              <div className="space-y-2.5">
                {tokens.map((tok, idx) => (
                  <div
                    key={tok.id}
                    className="grid gap-2 sm:grid-cols-12 items-center rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 p-3"
                  >
                    <input
                      type="text"
                      value={tok.address}
                      onChange={(e) =>
                        setTokens((prev) =>
                          prev.map((t) => (t.id === tok.id ? { ...t, address: e.target.value } : t))
                        )
                      }
                      placeholder="ERC-20 Token Address (0x...)"
                      aria-label={`Token ${idx + 1} contract address`}
                      className="sm:col-span-6 h-10 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 font-mono text-xs text-navy-900 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      inputMode="decimal"
                      value={tok.amount}
                      onChange={(e) =>
                        setTokens((prev) =>
                          prev.map((t) => (t.id === tok.id ? { ...t, amount: e.target.value } : t))
                        )
                      }
                      placeholder="Amount (or sweep full)"
                      aria-label={`Token ${idx + 1} amount`}
                      className="sm:col-span-3 h-10 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 font-mono text-xs text-navy-900 dark:text-slate-100 tabular-nums"
                    />
                    <div className="sm:col-span-3 flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleReadTokenBalance(tok.id)}
                        disabled={tok.loading}
                        className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-2 text-xs font-medium text-navy-900 dark:text-slate-100 hover:border-teal-500 cursor-pointer whitespace-nowrap"
                      >
                        {tok.loading ? 'Reading...' : tok.balanceLabel ?? 'Check Bal'}
                      </button>
                      {tokens.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setTokens((prev) => prev.filter((t) => t.id !== tok.id))}
                          aria-label={`Remove token ${idx + 1}`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-slate-500 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setTokens((prev) => [
                      ...prev,
                      { id: `tok-${Date.now()}`, address: '', amount: '' },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add another token</span>
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300 rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 p-4">
                The deployed <code className="font-mono">testclaimWeb</code> contract&apos;s{' '}
                <code className="font-mono">moveERC20</code> method sweeps ERC-20 token addresses
                only (80% net / {RESCUE_FEE_PERCENT}% protocol fee). To interact with a contract
                requiring native {activeChain.nativeSymbol} value, use{' '}
                <strong>Claim &amp; Transfer</strong> or <strong>Contract Interaction</strong>.
              </p>
            )}
          </div>
        )}

        {operation === 'rescue_nfts' && (
          <div className="space-y-4 border-t border-slate-200 dark:border-navy-800 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-navy-900 dark:text-slate-200">
                NFT Rescue (Free — 0% protocol fee)
              </p>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-navy-950 p-1">
                <button
                  type="button"
                  onClick={() => setNftMode('transfer')}
                  className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                    nftMode === 'transfer'
                      ? 'bg-white dark:bg-navy-800 text-navy-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Transfer Existing
                </button>
                <button
                  type="button"
                  onClick={() => setNftMode('mint_transfer')}
                  className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                    nftMode === 'mint_transfer'
                      ? 'bg-white dark:bg-navy-800 text-navy-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Mint &amp; Transfer
                </button>
              </div>
            </div>

            {nftMode === 'transfer' ? (
              <div className="space-y-2.5">
                {nfts.map((nft, idx) => (
                  <div
                    key={nft.id}
                    className="grid gap-2 sm:grid-cols-12 items-center rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 p-3"
                  >
                    <select
                      value={nft.standard}
                      onChange={(e) =>
                        setNfts((prev) =>
                          prev.map((n) =>
                            n.id === nft.id
                              ? { ...n, standard: e.target.value as 'erc721' | 'erc1155' }
                              : n
                          )
                        )
                      }
                      aria-label={`NFT ${idx + 1} standard`}
                      className="sm:col-span-2 h-10 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-2 text-xs text-navy-900 dark:text-slate-100"
                    >
                      <option value="erc721">ERC-721</option>
                      <option value="erc1155">ERC-1155</option>
                    </select>
                    <input
                      type="text"
                      value={nft.contract}
                      onChange={(e) =>
                        setNfts((prev) =>
                          prev.map((n) => (n.id === nft.id ? { ...n, contract: e.target.value } : n))
                        )
                      }
                      placeholder="NFT Contract Address (0x...)"
                      aria-label={`NFT ${idx + 1} contract`}
                      className="sm:col-span-5 h-10 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 font-mono text-xs text-navy-900 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      value={nft.tokenId}
                      onChange={(e) =>
                        setNfts((prev) =>
                          prev.map((n) => (n.id === nft.id ? { ...n, tokenId: e.target.value } : n))
                        )
                      }
                      placeholder="Token ID"
                      aria-label={`NFT ${idx + 1} token ID`}
                      className="sm:col-span-2 h-10 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 font-mono text-xs text-navy-900 dark:text-slate-100 tabular-nums"
                    />
                    <input
                      type="number"
                      min={1}
                      disabled={nft.standard !== 'erc1155'}
                      value={nft.quantity}
                      onChange={(e) =>
                        setNfts((prev) =>
                          prev.map((n) => (n.id === nft.id ? { ...n, quantity: e.target.value } : n))
                        )
                      }
                      placeholder="Qty"
                      aria-label={`NFT ${idx + 1} quantity`}
                      className="sm:col-span-2 h-10 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 font-mono text-xs text-navy-900 dark:text-slate-100 tabular-nums disabled:opacity-50"
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      {nfts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setNfts((prev) => prev.filter((n) => n.id !== nft.id))}
                          aria-label={`Remove NFT ${idx + 1}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-500 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setNfts((prev) => [
                      ...prev,
                      { id: `nft-${Date.now()}`, standard: 'erc721', contract: '', tokenId: '', quantity: '1' },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add another NFT</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  value={targetContract}
                  onChange={(e) => setTargetContract(e.target.value)}
                  placeholder="NFT Mint Contract Address (0x...)"
                  className="h-11 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3.5 font-mono text-xs text-navy-900 dark:text-slate-100"
                />
                <textarea
                  rows={3}
                  value={calldataHex}
                  onChange={(e) => setCalldataHex(e.target.value)}
                  placeholder="Mint hex calldata (0x...)"
                  className="w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 p-3.5 font-mono text-xs text-navy-900 dark:text-slate-100"
                />
              </div>
            )}
          </div>
        )}

        {/* Gas settings & Schedule */}
        <div className="grid gap-5 md:grid-cols-2 border-t border-slate-200 dark:border-navy-800 pt-5">
          <div className="space-y-2">
            <p className="text-sm font-medium text-navy-900 dark:text-slate-200">Gas priority</p>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-navy-950 p-1">
              {(['normal', 'fast', 'turbo', 'custom'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setGasPreset(preset)}
                  className={`flex-1 rounded-md py-2 text-xs font-medium capitalize cursor-pointer ${
                    gasPreset === preset
                      ? 'bg-white dark:bg-navy-800 text-navy-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            {gasPreset === 'custom' && (
              <input
                type="text"
                inputMode="decimal"
                value={customGasGwei}
                onChange={(e) => setCustomGasGwei(e.target.value)}
                placeholder="Custom gas price (gwei)"
                className="mt-2 h-10 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3 font-mono text-xs text-navy-900 dark:text-slate-100 tabular-nums"
              />
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-navy-900 dark:text-slate-200">
                Schedule rescue (optional)
              </p>
              <button
                type="button"
                onClick={() => setScheduleEnabled((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400 cursor-pointer"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                <span>{scheduleEnabled ? 'Hide scheduler' : 'Set launch time'}</span>
              </button>
            </div>
            {scheduleEnabled && (
              <div className="space-y-2 rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 p-3">
                <input
                  type="datetime-local"
                  value={scheduleDatetime}
                  onChange={(e) => setScheduleDatetime(e.target.value)}
                  className="h-10 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 text-xs text-navy-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={scheduleNotes}
                  onChange={(e) => setScheduleNotes(e.target.value)}
                  placeholder="Label (e.g. Airdrop claim window)"
                  className="h-10 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 text-xs text-navy-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleScheduleRescue}
                  className="h-9 rounded-md border border-teal-600 px-3 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-navy-800 cursor-pointer"
                >
                  Save to schedule queue
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Safety & optional referrer */}
        <div className="grid gap-4 md:grid-cols-2 border-t border-slate-200 dark:border-navy-800 pt-5">
          <label className="flex items-start gap-2.5 text-sm text-navy-900 dark:text-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={clearDelegationAfter}
              onChange={(e) => setClearDelegationAfter(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            <span>
              <span className="font-medium">Clear EIP-7702 delegation after rescue</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                Automatically resets the compromised wallet delegation back to zero address after execution (recommended).
              </span>
            </span>
          </label>

          <div className="space-y-1">
            <label
              htmlFor="referrer-address"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Referrer Address (optional)
            </label>
            <input
              id="referrer-address"
              type="text"
              value={referrerAddress}
              onChange={(e) => setReferrerAddress(e.target.value)}
              placeholder="0x... (leave empty for none)"
              className="h-10 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3 font-mono text-xs text-navy-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Inline Error & Tx Result */}
        {formError && (
          <p className="flex items-start gap-2 rounded-md border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </p>
        )}

        {txResult && (
          <div
            className={`rounded-md border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm ${
              txResult.status === 'confirmed'
                ? 'border-teal-500/40 bg-teal-50 dark:bg-navy-800 text-teal-800 dark:text-teal-200'
                : txResult.status === 'reverted'
                  ? 'border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300'
                  : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200'
            }`}
          >
            <div className="space-y-1">
              <p className="flex items-center gap-2 font-medium">
                {txResult.status === 'confirming' && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
                {txResult.status === 'confirmed' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                {(txResult.status === 'reverted' || txResult.status === 'pending_timeout') && (
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                )}
                <span>
                  {txResult.status === 'confirming' &&
                    `Waiting for block confirmation: ${truncateAddress(txResult.hash, 12, 8)}`}
                  {txResult.status === 'confirmed' &&
                    `Confirmed in block #${txResult.blockNumber}: ${truncateAddress(txResult.hash, 12, 8)}`}
                  {txResult.status === 'reverted' &&
                    `Reverted on-chain (block #${txResult.blockNumber}): ${truncateAddress(txResult.hash, 12, 8)}`}
                  {txResult.status === 'pending_timeout' &&
                    `Pending confirmation: ${truncateAddress(txResult.hash, 12, 8)}`}
                </span>
              </p>
              {txResult.reason && <p className="text-xs opacity-90">{txResult.reason}</p>}
              {txResult.cleanupTxHash && (
                <p className="text-xs opacity-90">
                  Delegation cleared:{' '}
                  {txResult.cleanupExplorer ? (
                    <a
                      href={txResult.cleanupExplorer}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono underline"
                    >
                      {truncateAddress(txResult.cleanupTxHash, 10, 6)}
                    </a>
                  ) : (
                    <span className="font-mono">{truncateAddress(txResult.cleanupTxHash, 10, 6)}</span>
                  )}
                </p>
              )}
              {txResult.cleanupError && (
                <p className="text-xs opacity-90">
                  Delegation cleanup skipped: {txResult.cleanupError}
                </p>
              )}
            </div>
            {txResult.explorer && (
              <a
                href={txResult.explorer}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold underline shrink-0"
              >
                <span>View on Explorer</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}

        {/* Primary Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-navy-800 pt-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Fee policy:{' '}
            {operation === 'rescue_nfts'
              ? 'Free (0% protocol fee on NFTs)'
              : `${RESCUE_FEE_PERCENT}% on recovered tokens/coins · 80% sent directly to recipient`}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleOpenPreview}
              className="inline-flex h-11 items-center justify-center rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-800 px-5 text-sm font-semibold text-navy-900 dark:text-slate-100 hover:border-teal-500 transition-colors cursor-pointer"
            >
              Preview EIP-7702 Payload
            </button>

            <button
              type="button"
              onClick={handleExecuteRescue}
              disabled={executing}
              className="inline-flex h-11 items-center gap-3 rounded-md bg-navy-900 dark:bg-teal-500 pl-5 pr-2 text-sm font-semibold text-white dark:text-navy-950 hover:bg-navy-800 dark:hover:bg-teal-400 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <span>{executing ? stageLabel || 'Executing...' : 'Execute Rescue'}</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-lime-400 text-navy-950">
                {executing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowUpRight className="h-4 w-4" />
                )}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Pre-flight Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pre-flight EIP-7702 payload preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4"
        >
          <div className="w-full max-w-xl rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-navy-800 pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                  Pre-flight EIP-7702 Summary
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Review all addresses carefully before signing locally.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="text-xs font-medium text-slate-500 hover:text-navy-900 dark:hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <dl className="space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Network</dt>
                <dd className="font-mono font-semibold text-navy-900 dark:text-white">
                  {activeChain.name} (ID {activeChain.chainId})
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Contract Method</dt>
                <dd className="font-mono font-semibold text-teal-700 dark:text-teal-300">
                  testclaimWeb.{resolvedMethodName}(…)
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Delegation Contract (to)</dt>
                <dd className="font-mono text-teal-700 dark:text-teal-300 break-all text-right">
                  {delegationContract}
                </dd>
              </div>
              {usesClaimTarget && isValidAddress(targetContract) && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Claim / Call Target</dt>
                  <dd className="font-mono text-navy-900 dark:text-white">
                    {truncateAddress(targetContract.trim(), 10, 6)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Assets</dt>
                <dd className="font-mono text-navy-900 dark:text-white tabular-nums">
                  {validTokenAddresses.length > 0 ? `${validTokenAddresses.length} ERC-20` : ''}
                  {validTokenAddresses.length > 0 && validNftItems.length > 0 ? ' · ' : ''}
                  {validNftItems.length > 0 ? `${validNftItems.length} NFT` : ''}
                  {validTokenAddresses.length === 0 && validNftItems.length === 0 ? 'Claim call only' : ''}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Sponsor (Gas Payer)</dt>
                <dd className="font-mono text-navy-900 dark:text-white">
                  {truncateAddress(sponsor.address, 10, 6)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Compromised Wallet</dt>
                <dd className="font-mono text-navy-900 dark:text-white">
                  {derivedCompromised ? truncateAddress(derivedCompromised, 10, 6) : '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Safe Recipient</dt>
                <dd className="font-mono text-navy-900 dark:text-white">
                  {truncateAddress(safeRecipient, 10, 6)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Auto-clear delegation</dt>
                <dd className="font-mono text-navy-900 dark:text-white">
                  {clearDelegationAfter ? 'Yes (reset to 0x0)' : 'No'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Fee Split</dt>
                <dd className="font-mono text-navy-900 dark:text-white tabular-nums">
                  {operation === 'rescue_nfts'
                    ? '0% fee (100% NFT to recipient)'
                    : sampleTokenAmount > 0
                      ? `${previewFee.netUserAmount.toFixed(4)} to you · ${previewFee.feeAmount.toFixed(4)} fee`
                      : `80% to you · ${RESCUE_FEE_PERCENT}% fee`}
                </dd>
              </div>
            </dl>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 dark:border-navy-800 pt-4">
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="h-10 rounded-md border border-slate-300 dark:border-navy-700 px-4 text-xs font-semibold text-navy-900 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteRescue}
                disabled={executing}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-navy-900 dark:bg-teal-500 px-5 text-xs font-semibold text-white dark:text-navy-950 cursor-pointer"
              >
                {executing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Confirm &amp; Broadcast</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scheduled Rescue Queue */}
      {scheduledRescues.length > 0 && (
        <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
            Scheduled Rescues
          </h3>
          <div className="divide-y divide-slate-200 dark:divide-navy-800">
            {scheduledRescues.map((item) => {
              const countdown = formatCountdown(item.executeAtMs, nowTick);
              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-navy-900 dark:text-white">
                      {item.notes || 'Scheduled EIP-7702 Rescue'} · {item.chainName}
                    </p>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      To: {truncateAddress(item.recipientAddress, 8, 6)} · Target:{' '}
                      {truncateAddress(item.targetContract, 8, 6)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        countdown.isReady
                          ? 'text-teal-600 dark:text-teal-400'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {countdown.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveScheduled(item.id)}
                      aria-label={`Delete scheduled rescue ${item.id}`}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
