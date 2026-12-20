import { useMemo, useState } from 'react';
import { ChevronDown, Search, ShieldCheck } from 'lucide-react';
import { BRAND_NAME, DELEGATION_CONTRACT_ADDRESS } from '../lib/chains';
import { FAQ_ITEMS, type FaqItem } from '../lib/content';
import { CopyButton } from '../components/CopyButton';
import { type AppRoute } from '../components/Navbar';

interface DocsPageProps {
  onNavigate: (route: AppRoute) => void;
}

const CATEGORIES: Array<{ id: 'all' | FaqItem['category']; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'basics', label: 'Basics' },
  { id: 'rescue', label: 'Rescue Flow' },
  { id: 'security', label: 'Security' },
  { id: 'fees', label: 'Fees & Gas' },
];

export function DocsPage({ onNavigate }: DocsPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | FaqItem['category']>('all');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const catMatch = category === 'all' || item.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header banner */}
      <div className="chamfer-tr bg-navy-900 dark:bg-navy-900 border border-navy-800 dark:border-navy-700 p-8 sm:p-12 text-white">
        <p className="font-mono text-xs text-teal-300">/Docs</p>
        <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
              How to Use {BRAND_NAME}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Rescue tokens, staked balances, airdrops, and NFTs from compromised EVM wallets in one atomic EIP-7702 transaction the sweeper bot cannot front-run.
            </p>
          </div>
          <div className="rounded-md bg-lime-400 px-5 py-3 text-navy-950 shrink-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide">Questions answered</p>
            <p className="font-display text-3xl font-bold tabular-nums">{FAQ_ITEMS.length}</p>
          </div>
        </div>
      </div>

      {/* Quick Start Guide */}
      <section className="mt-14">
        <div className="mb-8 space-y-2">
          <p className="font-mono text-xs text-teal-600 dark:text-teal-400">/3 steps</p>
          <h2 className="font-display text-3xl font-bold text-navy-900 dark:text-white">
            Quick Start Guide
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <article className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6">
            <p className="font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">01</p>
            <h3 className="mt-3 font-display text-xl font-bold text-navy-900 dark:text-white">
              Generate Sponsor Wallet
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 list-disc pl-4">
              <li>Open the Dashboard and generate a fresh EVM sponsor wallet locally.</li>
              <li>Fund the sponsor wallet — never the compromised address — with a small amount of native gas.</li>
              <li>Download or copy the JSON backup so you can withdraw unused gas afterward.</li>
            </ul>
          </article>

          <article className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6">
            <p className="font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">02</p>
            <h3 className="mt-3 font-display text-xl font-bold text-navy-900 dark:text-white">
              Rescue Your Assets
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 list-disc pl-4">
              <li>Select Claim &amp; Transfer, Transfer Tokens, Rescue NFTs, or Contract Interaction.</li>
              <li>Paste the compromised private key (stays strictly in your browser) and your safe recipient address.</li>
              <li>For claims, paste the target contract and hex calldata from your wallet confirmation screen.</li>
              <li>Preview the EIP-7702 payload, then broadcast with the sponsor wallet paying gas.</li>
            </ul>
          </article>

          <article className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6">
            <p className="font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">03</p>
            <h3 className="mt-3 font-display text-xl font-bold text-navy-900 dark:text-white">
              Withdraw Leftover Gas
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 list-disc pl-4">
              <li>Open the Withdraw tab after the rescue finishes confirming.</li>
              <li>Pick the network, click Max, and enter your clean personal wallet address.</li>
              <li>Transfer all remaining native gas back to yourself.</li>
            </ul>
          </article>
        </div>
      </section>

      {/* Delegation Contract Reference */}
      <section className="mt-12 rounded-lg border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-900 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                Configured EIP-7702 Delegation Contract
              </h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Always confirm contract bytecode on your chosen EVM chain before signing an authorization.
            </p>
            <code className="block font-mono text-xs sm:text-sm text-navy-900 dark:text-teal-300 break-all">
              {DELEGATION_CONTRACT_ADDRESS}
            </code>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <CopyButton value={DELEGATION_CONTRACT_ADDRESS} label="Copy address" />
            <button
              type="button"
              onClick={() => onNavigate('/advanced')}
              className="rounded-md bg-navy-900 dark:bg-teal-500 px-3.5 py-1.5 text-xs font-semibold text-white dark:text-navy-950 hover:bg-navy-800 transition-colors cursor-pointer"
            >
              Inspect on-chain
            </button>
          </div>
        </div>
      </section>

      {/* Calldata extraction guide */}
      <section className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6">
          <h3 className="font-display text-xl font-bold text-navy-900 dark:text-white">
            How to extract claim hex data safely
          </h3>
          <ol className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-5">
            <li>Connect your compromised wallet to the claiming dApp without sending gas to it.</li>
            <li>Trigger the claim button to open your wallet popup (Rabby, MetaMask, etc.).</li>
            <li>Open the Raw Data / Hex Data tab inside the popup before signing.</li>
            <li>Copy the full <code className="font-mono text-xs bg-slate-100 dark:bg-navy-800 px-1.5 py-0.5 rounded">0x...</code> calldata and the target contract address.</li>
            <li>Click Reject in the wallet popup, then paste those values into {BRAND_NAME}.</li>
          </ol>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6">
          <h3 className="font-display text-xl font-bold text-navy-900 dark:text-white">
            Client-side security model
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
            <li>Key generation uses browser CSPRNG via <code className="font-mono text-xs">viem/accounts</code>.</li>
            <li>EIP-7702 authorizations are signed locally in memory inside your browser tab.</li>
            <li>No backend server ever receives, logs, or relays your private keys.</li>
            <li>Network requests go directly to the EVM JSON-RPC endpoint for the chain you select.</li>
          </ul>
        </div>
      </section>

      {/* Searchable FAQ */}
      <section className="mt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <h2 className="font-display text-3xl font-bold text-navy-900 dark:text-white">
            Frequently Asked Questions
          </h2>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions..."
              aria-label="Search FAQ"
              className="h-10 w-full rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 pl-9 pr-3 text-sm text-navy-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-navy-900 rounded-lg w-fit">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat.id
                  ? 'bg-white dark:bg-navy-800 text-navy-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="rounded-lg border border-slate-200 dark:border-navy-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No questions match &ldquo;{query}&rdquo;. Try clearing your search.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-navy-800 border-y border-slate-200 dark:border-navy-800">
            {filteredFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : faq.id)}
                    className="flex w-full items-center justify-between gap-4 text-left text-base font-semibold text-navy-900 dark:text-white cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180 text-teal-600 dark:text-teal-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Clean URL Rescue Guides & Chain Pages */}
      <section className="mt-16 rounded-lg border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-900 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-xs text-teal-600 dark:text-teal-400">/Guides &amp; Networks</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-navy-900 dark:text-white">
              Step-by-Step Rescue Guides &amp; Chain Pages
            </h2>
          </div>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <a href="/guides/" className="text-teal-600 dark:text-teal-400 hover:underline">
              All guides →
            </a>
            <a href="/chains/" className="text-teal-600 dark:text-teal-400 hover:underline">
              All chains →
            </a>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: '/guides/bypass-sweeper-bot/', label: 'Bypass a Sweeper Bot (EIP-7702)' },
            { href: '/guides/claim-airdrop-hacked-wallet/', label: 'Claim Airdrop From Hacked Wallet' },
            { href: '/guides/rescue-nft/', label: 'Rescue NFTs (0% Protocol Fee)' },
            { href: '/guides/unstake-hacked-wallet/', label: 'Unstake Locked Tokens' },
            { href: '/guides/cuu-vi-bi-hack/', label: 'Hướng dẫn cứu ví bị hack (Tiếng Việt)' },
            { href: '/chains/ethereum/', label: 'Ethereum Wallet Rescue' },
            { href: '/chains/base/', label: 'Base Wallet Rescue' },
            { href: '/chains/arbitrum/', label: 'Arbitrum Wallet Rescue' },
            { href: '/chains/monad/', label: 'Monad Wallet Rescue' },
            { href: '/chains/berachain/', label: 'Berachain Wallet Rescue' },
            { href: '/chains/megaeth/', label: 'MegaETH Wallet Rescue' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-md border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-950 px-4 py-3 text-sm font-medium text-navy-900 dark:text-slate-100 hover:border-teal-500 hover:text-teal-600 dark:hover:border-teal-400 dark:hover:text-teal-400 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
