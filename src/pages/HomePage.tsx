import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  X as XIcon,
} from 'lucide-react';
import {
  BRAND_NAME,
  EVM_CHAINS,
  RESCUE_FEE_PERCENT,
  USER_RECEIVE_PERCENT,
} from '../lib/chains';
import {
  COMMUNITY_REVIEWS,
  COMPARISON_AUTOSWEEPER,
  COMPARISON_MANUAL,
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  PROBLEM_POINTS,
} from '../lib/content';
import { BrandLogo } from '../components/BrandLogo';
import { ChainMonogram } from '../components/ChainIcon';
import { type AppRoute } from '../components/Navbar';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const [reviewOffset, setReviewOffset] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  const visibleReviews = [0, 1, 2].map(
    (idx) => COMMUNITY_REVIEWS[(reviewOffset + idx) % COMMUNITY_REVIEWS.length]
  );

  const previewFaqs = FAQ_ITEMS.slice(0, 5);

  return (
    <main className="bg-white dark:bg-navy-950">
      {/* Hero section inside signature chamfered architectural frame */}
      <section className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6 lg:px-8">
        <div className="chamfer-tr bg-[#f2f6f6] dark:bg-navy-900 border border-slate-200/80 dark:border-navy-700/80 px-6 py-16 sm:px-12 sm:py-24 lg:py-28 text-center">
          <div className="mx-auto max-w-3xl space-y-7">
            <h1 className="font-display text-[clamp(2.5rem,5.4vw,4.4rem)] font-bold leading-[1.06] tracking-tight text-navy-900 dark:text-white text-balance">
              Save airdrop or tokens{' '}
              <span className="text-slate-500 dark:text-slate-400">from hacked wallet</span>
            </h1>

            <p className="mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              {BRAND_NAME} claims airdrops, recovers staked tokens, and sweeps NFTs out of compromised EVM wallets. The claim and its transfer happen in one atomic EIP-7702 transaction paid by a separate sponsor wallet.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/dashboard')}
                className="inline-flex h-12 items-center gap-4 rounded-md bg-navy-900 dark:bg-teal-500 pl-6 pr-2.5 text-sm font-semibold text-white dark:text-navy-950 hover:bg-navy-800 dark:hover:bg-teal-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Start a Rescue</span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-lime-400 text-navy-950">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/docs')}
                className="inline-flex h-12 items-center gap-4 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-800 pl-6 pr-2.5 text-sm font-semibold text-navy-900 dark:text-slate-100 hover:border-teal-500 dark:hover:border-teal-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>How it works</span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-slate-100 dark:bg-navy-900 text-slate-600 dark:text-slate-300">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Continuous EVM chain marquee */}
        <div
          aria-label="Supported EVM networks"
          className="mt-6 overflow-hidden border-y border-slate-200 dark:border-navy-800 py-4"
        >
          <div className="animate-marquee flex items-center gap-10">
            {[...EVM_CHAINS, ...EVM_CHAINS].map((chain, i) => (
              <div
                key={`${chain.id}-${i}`}
                className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 text-sm font-medium text-navy-900 dark:text-slate-200"
              >
                <ChainMonogram chain={chain} size="sm" />
                <span>{chain.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem statement band */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl sm:text-5xl font-bold leading-[1.1] tracking-tight text-navy-900 dark:text-white text-balance">
              Your wallet is hacked. Your assets are{' '}
              <span className="bg-lime-300/70 dark:bg-lime-400/25 px-1.5 text-navy-900 dark:text-lime-300">
                not gone yet.
              </span>
            </h2>
          </div>

          <ul className="lg:col-span-6 divide-y divide-slate-200 dark:divide-navy-800 border-y border-slate-200 dark:border-navy-800">
            {PROBLEM_POINTS.map((point, index) => (
              <li
                key={point}
                className="flex items-start gap-4 py-4 text-base text-slate-700 dark:text-slate-300"
              >
                <span className="font-mono text-xs text-teal-600 dark:text-teal-400 tabular-nums pt-1 shrink-0">
                  0{index + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How a rescue works */}
      <section className="border-y border-slate-200 dark:border-navy-800 bg-[#f6f9f9] dark:bg-navy-900/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 dark:text-white">
              How a rescue works
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Sponsored EIP-7702 atomic batching in four steps
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <article
                key={step.index}
                className="flex flex-col rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6"
              >
                <p className="font-mono text-xs font-medium text-teal-600 dark:text-teal-400 tabular-nums">
                  {step.index}
                </p>
                <h3 className="mt-4 font-display text-xl font-bold text-navy-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* What people say */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-10 flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 dark:text-white">
            What people say
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setReviewOffset(
                  (prev) => (prev - 1 + COMMUNITY_REVIEWS.length) % COMMUNITY_REVIEWS.length
                )
              }
              aria-label="Previous posts"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 dark:border-navy-700 text-navy-900 dark:text-slate-100 hover:border-teal-500 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setReviewOffset((prev) => (prev + 1) % COMMUNITY_REVIEWS.length)
              }
              aria-label="Next posts"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 dark:border-navy-700 text-navy-900 dark:text-slate-100 hover:border-teal-500 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {visibleReviews.map((review) => (
            <figure
              key={review.id}
              className="flex flex-col justify-between rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6"
            >
              <blockquote className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {review.quote.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-slate-100 dark:border-navy-800 pt-4">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 dark:bg-navy-800 font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">
                  {review.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy-900 dark:text-white truncate">
                    {review.author}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {review.handle} · {review.date}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <h2 className="mb-10 font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 dark:text-white">
          The difference is clear
        </h2>

        <div className="grid gap-6 lg:grid-cols-2 items-stretch">
          <div className="chamfer-tr flex flex-col justify-between bg-navy-900 dark:bg-navy-800 p-8 text-white">
            <div>
              <div className="flex items-center gap-4 pb-6 border-b border-white/15">
                <BrandLogo variant="full" className="h-16 w-16 p-1.5" />
                <div>
                  <h3 className="font-display text-2xl font-bold text-white">{BRAND_NAME}</h3>
                  <p className="text-sm text-teal-300">Sponsored EIP-7702 rescue</p>
                </div>
              </div>
              <ul className="mt-6 space-y-4">
                {COMPARISON_AUTOSWEEPER.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-slate-100">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-lime-400 text-navy-950">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-900 p-8">
            <div>
              <div className="pb-6 border-b border-slate-200 dark:border-navy-700">
                <h3 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
                  Doing it by hand
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Direct funding and separate transactions
                </p>
              </div>
              <ul className="mt-6 space-y-4">
                {COMPARISON_MANUAL.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-200 dark:bg-navy-800 text-slate-600 dark:text-slate-400">
                      <XIcon className="h-3.5 w-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Supported EVM Chains */}
      <section className="border-y border-slate-200 dark:border-navy-800 bg-[#f6f9f9] dark:bg-navy-900/50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mb-10 space-y-2">
            <p className="font-mono text-xs text-teal-600 dark:text-teal-400">/Networks</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 dark:text-white">
              Chains we rescue on
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              15 pre-configured EVM networks, plus any other EIP-7702 chain through the Custom Chain option.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {EVM_CHAINS.map((chain) => (
              <div
                key={chain.id}
                className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 px-4 py-3.5"
              >
                <ChainMonogram chain={chain} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy-900 dark:text-white truncate">
                    {chain.name}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    ID {chain.chainId}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-navy-800 pt-5 text-sm text-slate-600 dark:text-slate-300">
            <p>Need another EIP-7702 EVM chain? Add its RPC URL directly in Advanced or Rescue.</p>
            <button
              type="button"
              onClick={() => onNavigate('/advanced')}
              className="inline-flex items-center gap-1.5 font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
            >
              <span>Check any RPC</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-10 space-y-2">
          <p className="font-mono text-xs text-teal-600 dark:text-teal-400">/Pricing</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 dark:text-white">
            No upfront cost
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <article className="flex flex-col justify-between rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-7">
            <div>
              <h3 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                Tokens and coins
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Airdrops, ERC-20 tokens, and native coins
              </p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold text-navy-900 dark:text-white tabular-nums">
                  {RESCUE_FEE_PERCENT}%
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">of what is rescued</span>
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li>ERC-20 tokens and staked exits</li>
                <li>ETH, BNB, POL, and native gas coins</li>
                <li>Deducted inside the rescue transaction</li>
                <li>You receive {USER_RECEIVE_PERCENT}% directly</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-navy-900 dark:bg-teal-500 text-sm font-semibold text-white dark:text-navy-950 hover:bg-navy-800 dark:hover:bg-teal-400 transition-colors cursor-pointer"
            >
              <span>Start a Rescue</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </article>

          <article className="flex flex-col justify-between rounded-lg border border-teal-500/40 dark:border-teal-500/40 bg-teal-50/40 dark:bg-navy-900 p-7">
            <div>
              <h3 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                NFTs
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Transferred in full to your safe wallet
              </p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold text-teal-600 dark:text-teal-400">
                  Free
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">no protocol fee</span>
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li>ERC-721 collections and passes</li>
                <li>ERC-1155 semi-fungible items</li>
                <li>Mint and transfer in one atomic call</li>
                <li>Zero tokens deducted</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-teal-600 dark:bg-teal-500 text-sm font-semibold text-white dark:text-navy-950 hover:bg-teal-500 transition-colors cursor-pointer"
            >
              <span>Rescue NFTs</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </article>

          <article className="flex flex-col justify-between rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-7">
            <div>
              <h3 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                Network gas
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Paid strictly by your sponsor wallet
              </p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold text-navy-900 dark:text-white">
                  Gas
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">chain fee only</span>
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li>Never sent to the hacked wallet</li>
                <li>A small balance covers L2 rescues</li>
                <li>Normal, fast, turbo, or custom gwei</li>
                <li>Withdraw unused gas anytime</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-slate-300 dark:border-navy-700 text-sm font-semibold text-navy-900 dark:text-white hover:border-teal-500 transition-colors cursor-pointer"
            >
              <span>Generate Sponsor</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </article>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-3">
            <p className="font-mono text-xs text-teal-600 dark:text-teal-400">/FAQ</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Clear answers about sponsored EIP-7702 execution, keys, and fees.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/docs')}
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
            >
              <span>All questions</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-navy-800 border-y border-slate-200 dark:border-navy-800">
            {previewFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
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
        </div>
      </section>
    </main>
  );
}
