import { useEffect, useState } from 'react';
import { formatEther } from 'viem';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import {
  EVM_CHAINS,
  getExplorerTxUrl,
  type EvmChainConfig,
} from '../../lib/chains';
import {
  calculateGasMultiplierWei,
  calculateMaxWithdrawableWei,
  isValidAddress,
  type RescueHistoryItem,
  type SponsorWalletRecord,
} from '../../lib/evmUtils';
import {
  decodeTestclaimError,
  fetchGasPrice,
  fetchNativeBalance,
  withdrawSponsorGas,
  type TxConfirmationStatus,
} from '../../lib/evmClient';

interface WithdrawTabProps {
  sponsor: SponsorWalletRecord | null;
  selectedChain: EvmChainConfig;
  onSelectChain: (chain: EvmChainConfig) => void;
  onGoToGenerate: () => void;
  onAddHistory: (item: RescueHistoryItem) => void;
  onNotify: (tone: 'success' | 'error' | 'info', message: string) => void;
}

export function WithdrawTab({
  sponsor,
  selectedChain,
  onSelectChain,
  onGoToGenerate,
  onAddHistory,
  onNotify,
}: WithdrawTabProps) {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [useMax, setUseMax] = useState(false);
  const [gasMultiplier, setGasMultiplier] = useState(1.0);
  const [balanceWei, setBalanceWei] = useState<bigint | null>(null);
  const [gasPriceWei, setGasPriceWei] = useState<bigint | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [txResult, setTxResult] = useState<{
    hash: string;
    explorer: string;
    status: 'confirming' | TxConfirmationStatus;
    blockNumber?: string;
    reason?: string;
  } | null>(null);

  const loadChainState = async () => {
    if (!sponsor) return;
    setLoadingInfo(true);
    setError('');
    try {
      const [bal, gas] = await Promise.all([
        fetchNativeBalance(selectedChain.rpcUrl, sponsor.address, selectedChain),
        fetchGasPrice(selectedChain.rpcUrl, selectedChain),
      ]);
      setBalanceWei(bal.wei);
      setGasPriceWei(gas.wei);
    } catch {
      setBalanceWei(null);
      setGasPriceWei(null);
      setError(`Unable to reach ${selectedChain.name} RPC.`);
    } finally {
      setLoadingInfo(false);
    }
  };

  useEffect(() => {
    loadChainState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sponsor, selectedChain]);

  if (!sponsor) {
    return (
      <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-900 p-8 sm:p-10">
        <h2 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
          Sponsor Wallet Required
        </h2>
        <p className="mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-300">
          Generate or import your sponsor wallet on the Generate tab first so you can withdraw any remaining gas balance.
        </p>
        <button
          type="button"
          onClick={onGoToGenerate}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-navy-900 dark:bg-teal-500 px-4 text-xs font-semibold text-white dark:text-navy-950 cursor-pointer"
        >
          <span>Go to Generate</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </section>
    );
  }

  const effectiveGasPrice = gasPriceWei
    ? calculateGasMultiplierWei(gasPriceWei, gasMultiplier)
    : 0n;
  const maxWei =
    balanceWei !== null && effectiveGasPrice > 0n
      ? calculateMaxWithdrawableWei(balanceWei, effectiveGasPrice, 21000n)
      : 0n;

  const handleSetMax = () => {
    setUseMax(true);
    setAmount(formatEther(maxWei));
  };

  const handleWithdraw = async () => {
    setError('');
    setTxResult(null);

    if (!isValidAddress(recipient)) {
      setError('Enter a valid 0x destination wallet address.');
      return;
    }
    if (!useMax && (!amount.trim() || Number(amount) <= 0)) {
      setError('Enter an amount to withdraw or click Max.');
      return;
    }

    setSending(true);
    try {
      const res = await withdrawSponsorGas({
        chain: selectedChain,
        sponsorPrivateKey: sponsor.privateKey,
        recipient: recipient.trim() as `0x${string}`,
        amountEth: useMax ? 'max' : amount.trim(),
        gasMultiplier,
        onBroadcast: (hash) => {
          const explorer = getExplorerTxUrl(selectedChain.explorerUrl, hash);
          setTxResult({ hash, explorer, status: 'confirming' });
          onNotify('info', `Withdrawal broadcast on ${selectedChain.name}. Waiting for confirmation...`);
        },
      });
      const explorer = getExplorerTxUrl(selectedChain.explorerUrl, res.txHash);
      const conf = res.confirmation;
      setTxResult({
        hash: res.txHash,
        explorer,
        status: conf.status,
        blockNumber: conf.blockNumber?.toString(),
        reason: conf.reason,
      });
      onAddHistory({
        id: `wd-${Date.now()}`,
        timestamp: Date.now(),
        chainId: selectedChain.chainId,
        chainName: selectedChain.name,
        operation: 'withdraw_gas',
        delegationContract: '—',
        recipientAddress: recipient.trim(),
        status: conf.status === 'reverted' ? 'failed' : 'submitted',
        txHash: res.txHash,
        explorerUrl: explorer,
        summary:
          conf.status === 'confirmed'
            ? `Withdrew ${formatEther(res.sentWei)} ${selectedChain.nativeSymbol} (block #${conf.blockNumber?.toString()})`
            : conf.reason ?? `Withdrawal broadcast (${formatEther(res.sentWei)} ${selectedChain.nativeSymbol})`,
      });
      if (conf.status === 'confirmed') {
        onNotify('success', `Confirmed in block #${conf.blockNumber?.toString()} on ${selectedChain.name}.`);
      } else if (conf.status === 'reverted') {
        onNotify('error', conf.reason ?? 'Withdrawal reverted on-chain.');
      } else {
        onNotify('info', conf.reason ?? 'Withdrawal still pending confirmation.');
      }
      loadChainState();
    } catch (err) {
      const msg = decodeTestclaimError(err);
      setError(msg);
      onNotify('error', msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-navy-800 pb-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
            Withdraw Leftover Gas
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Sweep unused native gas from your sponsor wallet back to your personal wallet.
          </p>
        </div>

        <button
          type="button"
          onClick={loadChainState}
          disabled={loadingInfo}
          className="inline-flex h-10 items-center gap-1.5 rounded-md border border-slate-300 dark:border-navy-700 px-3 text-xs font-medium text-navy-900 dark:text-slate-100 hover:border-teal-500 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingInfo ? 'animate-spin' : ''}`} />
          <span>Refresh balance</span>
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="wd-chain"
            className="block text-sm font-medium text-navy-900 dark:text-slate-200"
          >
            Network
          </label>
          <select
            id="wd-chain"
            value={selectedChain.id}
            onChange={(e) => {
              const found = EVM_CHAINS.find((c) => c.id === e.target.value);
              if (found) onSelectChain(found);
            }}
            className="h-11 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3 text-sm text-navy-900 dark:text-slate-100"
          >
            {EVM_CHAINS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.nativeSymbol})
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Available balance</p>
            <p className="font-mono text-lg font-bold text-navy-900 dark:text-white tabular-nums">
              {balanceWei !== null ? Number(formatEther(balanceWei)).toFixed(6) : '—'}{' '}
              <span className="text-xs font-medium text-slate-500">
                {selectedChain.nativeSymbol}
              </span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400">Max withdrawable</p>
            <p className="font-mono text-xs font-semibold text-teal-600 dark:text-teal-400 tabular-nums">
              {maxWei > 0n ? Number(formatEther(maxWei)).toFixed(6) : '0'} {selectedChain.nativeSymbol}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="wd-recipient"
          className="block text-sm font-medium text-navy-900 dark:text-slate-200"
        >
          Destination Safe Wallet Address
        </label>
        <input
          id="wd-recipient"
          type="text"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="0x..."
          className="h-11 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3.5 font-mono text-sm text-navy-900 dark:text-slate-100"
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="wd-amount"
            className="block text-sm font-medium text-navy-900 dark:text-slate-200"
          >
            Amount ({selectedChain.nativeSymbol})
          </label>
          <div className="flex gap-2">
            <input
              id="wd-amount"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                setUseMax(false);
                setAmount(e.target.value);
              }}
              placeholder="0.00"
              className="h-11 flex-1 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3.5 font-mono text-sm text-navy-900 dark:text-slate-100 tabular-nums"
            />
            <button
              type="button"
              onClick={handleSetMax}
              className="h-11 rounded-md border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 px-4 text-xs font-semibold text-navy-900 dark:text-slate-100 hover:border-teal-500 transition-colors cursor-pointer"
            >
              Max
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-navy-900 dark:text-slate-200">Gas priority</p>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-navy-950 p-1">
            {[
              { label: 'Normal', mult: 1.0 },
              { label: 'Fast', mult: 1.25 },
              { label: 'Turbo', mult: 1.5 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setGasMultiplier(opt.mult)}
                className={`flex-1 rounded-md py-2 text-xs font-medium transition-colors cursor-pointer ${
                  gasMultiplier === opt.mult
                    ? 'bg-white dark:bg-navy-800 text-navy-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <p className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {txResult && (
        <div
          className={`rounded-md border p-4 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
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
                  `Waiting for block confirmation: ${txResult.hash.slice(0, 14)}…`}
                {txResult.status === 'confirmed' &&
                  `Confirmed in block #${txResult.blockNumber}: ${txResult.hash.slice(0, 14)}…`}
                {txResult.status === 'reverted' &&
                  `Reverted in block #${txResult.blockNumber}: ${txResult.hash.slice(0, 14)}…`}
                {txResult.status === 'pending_timeout' &&
                  `Pending confirmation: ${txResult.hash.slice(0, 14)}…`}
              </span>
            </p>
            {txResult.reason && <p className="text-xs opacity-90">{txResult.reason}</p>}
          </div>
          <a
            href={txResult.explorer}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold underline shrink-0"
          >
            <span>View on Explorer</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={handleWithdraw}
        disabled={sending}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-navy-900 dark:bg-teal-500 px-6 text-sm font-semibold text-white dark:text-navy-950 hover:bg-navy-800 dark:hover:bg-teal-400 disabled:opacity-50 transition-colors cursor-pointer"
      >
        {sending && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>Withdraw {selectedChain.nativeSymbol}</span>
      </button>
    </section>
  );
}
