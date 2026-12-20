import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  Trash2,
  Wallet,
} from 'lucide-react';
import { EVM_CHAINS, type EvmChainConfig, getExplorerAddressUrl } from '../../lib/chains';
import { type SponsorWalletRecord } from '../../lib/evmUtils';
import {
  fetchNativeBalance,
  generateSponsorWallet,
  importSponsorWallet,
} from '../../lib/evmClient';
import { CopyButton } from '../CopyButton';
import { ChainMonogram } from '../ChainIcon';

interface GenerateTabProps {
  sponsor: SponsorWalletRecord | null;
  selectedChain: EvmChainConfig;
  onSelectChain: (chain: EvmChainConfig) => void;
  onSaveSponsor: (record: SponsorWalletRecord) => void;
  onClearSponsor: () => void;
  onGoToRescue: () => void;
  onNotify: (tone: 'success' | 'error' | 'info', message: string) => void;
}

export function GenerateTab({
  sponsor,
  selectedChain,
  onSelectChain,
  onSaveSponsor,
  onClearSponsor,
  onGoToRescue,
  onNotify,
}: GenerateTabProps) {
  const [showKey, setShowKey] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importError, setImportError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [balance, setBalance] = useState<string | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [balanceError, setBalanceError] = useState('');

  const loadBalance = async (target: SponsorWalletRecord, chain: EvmChainConfig) => {
    setLoadingBalance(true);
    setBalanceError('');
    try {
      const res = await fetchNativeBalance(chain.rpcUrl, target.address, chain);
      setBalance(res.formatted);
    } catch {
      setBalance(null);
      setBalanceError(`Could not read balance from ${chain.name} RPC.`);
    } finally {
      setLoadingBalance(false);
    }
  };

  useEffect(() => {
    if (sponsor) {
      loadBalance(sponsor, selectedChain);
    } else {
      setBalance(null);
      setBalanceError('');
    }
  }, [sponsor, selectedChain]);

  const handleGenerate = () => {
    const wallet = generateSponsorWallet();
    onSaveSponsor(wallet);
    setShowKey(false);
    setImportOpen(false);
    setConfirmDelete(false);
    onNotify('success', 'New EVM sponsor wallet generated locally in your browser.');
  };

  const handleImport = () => {
    setImportError('');
    try {
      const wallet = importSponsorWallet(importInput);
      onSaveSponsor(wallet);
      setImportInput('');
      setImportOpen(false);
      setShowKey(false);
      onNotify('success', 'Sponsor wallet imported locally.');
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Invalid private key.');
    }
  };

  const handleDownloadBackup = () => {
    if (!sponsor) return;
    const payload = {
      app: 'Autosweeper',
      type: 'evm-sponsor-wallet',
      address: sponsor.address,
      privateKey: sponsor.privateKey,
      createdAt: new Date(sponsor.createdAt).toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `autosweeper-sponsor-${sponsor.address.slice(2, 8)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('info', 'Sponsor wallet backup downloaded.');
  };

  if (!sponsor) {
    return (
      <div className="space-y-6">
        <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-900 p-8 sm:p-10">
          <div className="max-w-xl space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900 dark:text-white">
              No EVM Sponsor Wallet
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Generate a fresh EVM wallet inside your browser to pay gas for your rescue. Private keys never leave your device and are stored only in localStorage.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex h-11 items-center gap-3 rounded-md bg-navy-900 dark:bg-teal-500 pl-5 pr-2 text-sm font-semibold text-white dark:text-navy-950 hover:bg-navy-800 dark:hover:bg-teal-400 transition-colors cursor-pointer"
              >
                <span>Generate EVM Wallet</span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-lime-400 text-navy-950">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setImportOpen((v) => !v)}
                className="inline-flex h-11 items-center gap-2 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-800 px-4 text-sm font-medium text-navy-900 dark:text-slate-100 hover:border-teal-500 transition-colors cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                <span>Import Existing Key</span>
              </button>
            </div>

            {importOpen && (
              <div className="mt-4 rounded-md border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-950 p-4 space-y-3">
                <label
                  htmlFor="sponsor-import-key"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Sponsor Private Key (hex, 64 characters)
                </label>
                <input
                  id="sponsor-import-key"
                  type="password"
                  value={importInput}
                  onChange={(e) => setImportInput(e.target.value)}
                  placeholder="0x..."
                  autoComplete="off"
                  className="h-10 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 font-mono text-xs text-navy-900 dark:text-slate-100"
                />
                {importError && (
                  <p className="text-xs text-red-600 dark:text-red-400">{importError}</p>
                )}
                <button
                  type="button"
                  onClick={handleImport}
                  className="h-9 rounded-md bg-teal-600 dark:bg-teal-500 px-4 text-xs font-semibold text-white dark:text-navy-950 hover:bg-teal-500 transition-colors cursor-pointer"
                >
                  Save Sponsor Key
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-navy-800 pb-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 dark:bg-navy-800 text-teal-600 dark:text-teal-400">
              <Wallet className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                Active EVM Sponsor Wallet
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {sponsor.source === 'generated' ? 'Generated locally' : 'Imported locally'} · Stored in browser localStorage
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToRescue}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-navy-900 dark:bg-teal-500 px-4 text-xs font-semibold text-white dark:text-navy-950 hover:bg-navy-800 dark:hover:bg-teal-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Continue to Rescue</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        {/* Public Address */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Fund this Sponsor Address with native gas (never fund the hacked wallet)
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <code className="flex-1 rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 px-3.5 py-3 font-mono text-xs sm:text-sm text-navy-900 dark:text-teal-300 break-all">
              {sponsor.address}
            </code>
            <div className="flex items-center gap-2 shrink-0">
              <CopyButton value={sponsor.address} label="Copy address" className="h-11" />
              <a
                href={getExplorerAddressUrl(selectedChain.explorerUrl, sponsor.address)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1 rounded-md border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-3 text-xs font-medium text-navy-900 dark:text-slate-200 hover:border-teal-500 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explorer</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Live Balance Check */}
        <div className="rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Gas balance on {selectedChain.name}
              </p>
              <div className="flex items-baseline gap-2">
                {loadingBalance ? (
                  <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking RPC...
                  </span>
                ) : (
                  <>
                    <span className="font-mono text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
                      {balance !== null ? Number(balance).toFixed(6) : '—'}
                    </span>
                    <span className="font-mono text-sm font-medium text-slate-500 dark:text-slate-400">
                      {selectedChain.nativeSymbol}
                    </span>
                  </>
                )}
              </div>
              {balanceError && (
                <p className="text-xs text-amber-600 dark:text-amber-400">{balanceError}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="gen-chain-select" className="sr-only">
                Select network to check balance
              </label>
              <select
                id="gen-chain-select"
                value={selectedChain.id}
                onChange={(e) => {
                  const found = EVM_CHAINS.find((c) => c.id === e.target.value);
                  if (found) onSelectChain(found);
                }}
                className="h-10 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 text-sm text-navy-900 dark:text-slate-100"
              >
                {EVM_CHAINS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.nativeSymbol})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => loadBalance(sponsor, selectedChain)}
                disabled={loadingBalance}
                aria-label="Refresh sponsor balance"
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 text-xs font-medium text-navy-900 dark:text-slate-100 hover:border-teal-500 transition-colors cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingBalance ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {EVM_CHAINS.slice(0, 6).map((chain) => (
              <button
                key={chain.id}
                type="button"
                onClick={() => onSelectChain(chain)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  selectedChain.id === chain.id
                    ? 'border-teal-500 bg-teal-50 dark:bg-navy-800 text-teal-700 dark:text-teal-300'
                    : 'border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 text-slate-600 dark:text-slate-300'
                }`}
              >
                <ChainMonogram chain={chain} size="sm" />
                <span>{chain.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Private Key Controls */}
        <div className="space-y-2 border-t border-slate-200 dark:border-navy-800 pt-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Sponsor Private Key (keep secret — needed only to withdraw unused gas later)
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <code className="flex-1 rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 px-3.5 py-3 font-mono text-xs text-navy-900 dark:text-slate-200 break-all">
              {showKey ? sponsor.privateKey : '•'.repeat(66)}
            </code>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="inline-flex h-11 items-center gap-1.5 rounded-md border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-3 text-xs font-medium text-navy-900 dark:text-slate-100 hover:border-teal-500 transition-colors cursor-pointer"
              >
                {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{showKey ? 'Hide' : 'Reveal'}</span>
              </button>
              <CopyButton value={sponsor.privateKey} label="Copy key" className="h-11" />
            </div>
          </div>
        </div>

        {/* Backup & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-800 px-3.5 text-xs font-semibold text-navy-900 dark:text-slate-100 hover:border-teal-500 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download JSON Backup</span>
            </button>
          </div>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove sponsor wallet</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-md border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-3 py-1.5">
              <span className="text-xs text-red-800 dark:text-red-200">
                Backed up the key?
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearSponsor();
                  setConfirmDelete(false);
                  onNotify('info', 'Sponsor wallet removed from this browser.');
                }}
                className="rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2 py-1 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
