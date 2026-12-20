import { useEffect, useState } from 'react';
import { ArrowUpRight, Trash2 } from 'lucide-react';
import {
  BRAND_NAME,
  DELEGATION_CONTRACT_ADDRESS,
  EVM_CHAINS,
  type EvmChainConfig,
} from '../lib/chains';
import {
  STORAGE_KEYS,
  truncateAddress,
  type RescueHistoryItem,
  type ScheduledRescueItem,
  type SponsorWalletRecord,
} from '../lib/evmUtils';
import { GenerateTab } from '../components/dashboard/GenerateTab';
import { RescueTab } from '../components/dashboard/RescueTab';
import { WithdrawTab } from '../components/dashboard/WithdrawTab';

export type DashboardTab = 'generate' | 'rescue' | 'withdraw';

interface DashboardPageProps {
  initialTab?: DashboardTab;
  customRpcInitial?: string;
  onNotify: (tone: 'success' | 'error' | 'info', message: string) => void;
}

export function DashboardPage({
  initialTab = 'generate',
  customRpcInitial,
  onNotify,
}: DashboardPageProps) {
  const [tab, setTab] = useState<DashboardTab>(initialTab);
  const [selectedChain, setSelectedChain] = useState<EvmChainConfig>(EVM_CHAINS[0]);

  const [sponsor, setSponsor] = useState<SponsorWalletRecord | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.sponsor);
      return raw ? (JSON.parse(raw) as SponsorWalletRecord) : null;
    } catch {
      return null;
    }
  });

  const [delegationContract, setDelegationContract] = useState<string>(() => {
    try {
      return (
        localStorage.getItem(STORAGE_KEYS.delegationOverride) ||
        DELEGATION_CONTRACT_ADDRESS
      );
    } catch {
      return DELEGATION_CONTRACT_ADDRESS;
    }
  });

  const [history, setHistory] = useState<RescueHistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.history);
      return raw ? (JSON.parse(raw) as RescueHistoryItem[]) : [];
    } catch {
      return [];
    }
  });

  const [scheduled, setScheduled] = useState<ScheduledRescueItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.scheduled);
      return raw ? (JSON.parse(raw) as ScheduledRescueItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (customRpcInitial) {
      setTab('rescue');
    }
  }, [customRpcInitial]);

  const saveSponsor = (record: SponsorWalletRecord) => {
    setSponsor(record);
    try {
      localStorage.setItem(STORAGE_KEYS.sponsor, JSON.stringify(record));
    } catch {
      // ignore storage errors
    }
  };

  const clearSponsor = () => {
    setSponsor(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.sponsor);
    } catch {
      // ignore
    }
  };

  const updateDelegationContract = (addr: string) => {
    setDelegationContract(addr);
    try {
      localStorage.setItem(STORAGE_KEYS.delegationOverride, addr);
    } catch {
      // ignore
    }
  };

  const addHistory = (item: RescueHistoryItem) => {
    setHistory((prev) => {
      const next = [item, ...prev].slice(0, 25);
      try {
        localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEYS.history);
    } catch {
      // ignore
    }
  };

  const addScheduled = (item: ScheduledRescueItem) => {
    setScheduled((prev) => {
      const next = [item, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.scheduled, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const removeScheduled = (id: string) => {
    setScheduled((prev) => {
      const next = prev.filter((s) => s.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.scheduled, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const heroCopy: Record<DashboardTab, { title: string; body: string }> = {
    generate: {
      title: 'Generate Sponsor',
      body: 'Any gas you send to your compromised wallet is swept away within seconds. Create a fresh EVM sponsor wallet here and fund that one instead — it pays gas for the rescue on your behalf.',
    },
    rescue: {
      title: sponsor ? 'Rescue Assets' : 'Sponsor Wallet Required',
      body: sponsor
        ? `Configure an atomic EIP-7702 rescue on ${selectedChain.name}. Claims, transfers, NFT rescues, and contract calls are signed locally and paid by your sponsor wallet.`
        : 'Generate a sponsor wallet first on the Generate tab and fund it with native gas fees before configuring your rescue.',
    },
    withdraw: {
      title: sponsor ? 'Withdraw Gas' : 'Sponsor Wallet Required',
      body: sponsor
        ? 'When your rescue finishes confirming, pull any unused native gas tokens out of the sponsor wallet back to your personal address.'
        : 'Generate a sponsor wallet first on the Generate tab and fund it with gas fees.',
    },
  };

  const currentHero = heroCopy[tab];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="sr-only">{BRAND_NAME} Rescue Dashboard — Recover Tokens from Hacked EVM Wallets</h1>

      {/* 3-step Dashboard Tab Bar */}
      <div
        role="tablist"
        aria-label="Rescue workflow steps"
        className="grid grid-cols-3 overflow-hidden rounded-lg border border-navy-900 dark:border-navy-700 bg-navy-900 dark:bg-navy-950"
      >
        {(
          [
            { id: 'generate', idx: '/01', label: 'Generate' },
            { id: 'rescue', idx: '/02', label: 'Rescue' },
            { id: 'withdraw', idx: '/03', label: 'Withdraw' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`flex items-center justify-center gap-2 py-3.5 px-3 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-lime-400 text-navy-950'
                  : 'text-slate-300 hover:bg-navy-800 hover:text-white'
              }`}
            >
              <span className="font-mono text-xs opacity-75">{item.idx}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Signature chamfered navy header panel */}
      <div className="chamfer-tr mt-3 bg-navy-900 dark:bg-navy-900 border border-navy-800 dark:border-navy-700 px-6 py-10 sm:px-10 sm:py-12 text-white flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            {currentHero.title}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-slate-300">
            {currentHero.body}
          </p>
        </div>

        <div className="rounded-md bg-lime-400 px-5 py-3.5 text-navy-950 shrink-0 min-w-[200px]">
          <p className="text-[11px] font-semibold uppercase tracking-wide">
            EVM Sponsor
          </p>
          <p className="mt-0.5 font-mono text-lg sm:text-xl font-bold tabular-nums">
            {sponsor ? truncateAddress(sponsor.address, 6, 4) : 'None'}
          </p>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {tab === 'generate' && (
          <GenerateTab
            sponsor={sponsor}
            selectedChain={selectedChain}
            onSelectChain={setSelectedChain}
            onSaveSponsor={saveSponsor}
            onClearSponsor={clearSponsor}
            onGoToRescue={() => setTab('rescue')}
            onNotify={onNotify}
          />
        )}

        {tab === 'rescue' && (
          <RescueTab
            sponsor={sponsor}
            selectedChain={selectedChain}
            onSelectChain={setSelectedChain}
            delegationContract={delegationContract}
            onChangeDelegationContract={updateDelegationContract}
            customRpcInitial={customRpcInitial}
            scheduledRescues={scheduled}
            onAddScheduled={addScheduled}
            onRemoveScheduled={removeScheduled}
            onAddHistory={addHistory}
            onGoToGenerate={() => setTab('generate')}
            onNotify={onNotify}
          />
        )}

        {tab === 'withdraw' && (
          <WithdrawTab
            sponsor={sponsor}
            selectedChain={selectedChain}
            onSelectChain={setSelectedChain}
            onGoToGenerate={() => setTab('generate')}
            onAddHistory={addHistory}
            onNotify={onNotify}
          />
        )}
      </div>

      {/* Local Activity History */}
      {history.length > 0 && (
        <section className="mt-10 rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-navy-800">
            <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
              Local Activity History
            </h3>
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#f6f9f9] dark:bg-navy-950 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-medium">Time</th>
                  <th className="px-4 py-3 font-medium">Network</th>
                  <th className="px-4 py-3 font-medium">Summary</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Transaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-navy-800">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-navy-800/40">
                    <td className="px-6 py-3 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                      {new Date(item.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-medium text-navy-900 dark:text-white whitespace-nowrap">
                      {item.chainName}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {item.summary}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-medium capitalize text-navy-900 dark:text-slate-200">
                      {item.status}
                    </td>
                    <td className="px-6 py-3 text-right whitespace-nowrap">
                      {item.explorerUrl && item.txHash ? (
                        <a
                          href={item.explorerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-xs text-teal-600 dark:text-teal-400 hover:underline"
                        >
                          <span>{truncateAddress(item.txHash, 8, 6)}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
