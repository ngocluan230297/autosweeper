import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { BRAND_NAME, RESCUE_FEE_PERCENT } from '../lib/chains';
import {
  calculateRescueFeeSplit,
  generateReferralCode,
  isValidAddress,
  STORAGE_KEYS,
} from '../lib/evmUtils';
import { CopyButton } from '../components/CopyButton';

export function ReferPage() {
  const [payoutWallet, setPayoutWallet] = useState('');
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.referral) || generateReferralCode();
    } catch {
      return generateReferralCode();
    }
  });
  const [rescueValueUsd, setRescueValueUsd] = useState(5000);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.referral, code);
    } catch {
      // ignore storage errors
    }
  }, [code]);

  const baseOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://autosweeper.app';
  const refLink = `${baseOrigin}/#/dashboard?ref=${encodeURIComponent(code)}`;

  const split = calculateRescueFeeSplit(rescueValueUsd, 'token');
  const referrerShare = split.feeAmount * 0.25; // 25% of protocol rescue fee

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="chamfer-tr bg-navy-900 border border-navy-800 p-8 sm:p-12 text-white">
        <p className="font-mono text-xs text-teal-300">/Refer</p>
        <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
              Help others recover &amp; earn
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              Share your {BRAND_NAME} referral link with users whose EVM wallets are compromised. Your link attaches directly to the Rescue Dashboard URL locally.
            </p>
          </div>
          <div className="rounded-md bg-lime-400 px-5 py-3 text-navy-950 shrink-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide">Fee share</p>
            <p className="font-display text-3xl font-bold tabular-nums">25%</p>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
              Create your referral link
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Optionally enter an EVM payout address to personalize your code prefix.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="payout-wallet"
              className="block text-sm font-medium text-navy-900 dark:text-slate-200"
            >
              Optional payout wallet (0x...)
            </label>
            <input
              id="payout-wallet"
              type="text"
              value={payoutWallet}
              onChange={(e) => setPayoutWallet(e.target.value)}
              placeholder="0x..."
              className="h-11 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3.5 font-mono text-sm text-navy-900 dark:text-slate-100"
            />
            {payoutWallet && !isValidAddress(payoutWallet) && (
              <p className="text-xs text-red-600 dark:text-red-400">
                Enter a valid 42-character EVM address.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px] rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 px-4 py-3 font-mono text-sm font-semibold text-navy-900 dark:text-teal-300">
              {code}
            </div>
            <button
              type="button"
              onClick={() => setCode(generateReferralCode(payoutWallet.slice(2, 8)))}
              className="inline-flex h-11 items-center gap-2 rounded-md border border-slate-300 dark:border-navy-700 px-4 text-sm font-medium text-navy-900 dark:text-slate-100 hover:border-teal-500 transition-colors cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Regenerate</span>
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Shareable link</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <code className="flex-1 truncate rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 px-3.5 py-2.5 font-mono text-xs text-navy-900 dark:text-slate-200">
                {refLink}
              </code>
              <CopyButton value={refLink} label="Copy link" className="h-10 px-4" />
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-900 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
              Reward estimator
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Estimate the fee split on an ERC-20 or native token rescue.
            </p>

            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="rescue-slider" className="font-medium text-navy-900 dark:text-slate-200">
                  Rescued token value
                </label>
                <span className="font-mono font-semibold text-navy-900 dark:text-white tabular-nums">
                  ${rescueValueUsd.toLocaleString()}
                </span>
              </div>
              <input
                id="rescue-slider"
                type="range"
                min={250}
                max={50000}
                step={250}
                value={rescueValueUsd}
                onChange={(e) => setRescueValueUsd(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
            </div>
          </div>

          <dl className="divide-y divide-slate-200 dark:divide-navy-700 border-y border-slate-200 dark:border-navy-700 text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="text-slate-600 dark:text-slate-400">Victim receives (80%)</dt>
              <dd className="font-mono font-semibold text-navy-900 dark:text-white tabular-nums">
                ${split.netUserAmount.toLocaleString()}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-slate-600 dark:text-slate-400">
                Protocol fee ({RESCUE_FEE_PERCENT}%)
              </dt>
              <dd className="font-mono font-semibold text-navy-900 dark:text-white tabular-nums">
                ${split.feeAmount.toLocaleString()}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="font-semibold text-teal-700 dark:text-teal-400">Your share (25% of fee)</dt>
              <dd className="font-mono text-lg font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                ${referrerShare.toLocaleString()}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
