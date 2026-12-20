import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { COMMUNITY_REVIEWS, type ReviewItem } from '../lib/content';
import { BRAND_NAME, X_URL } from '../lib/chains';
import { type AppRoute } from '../components/Navbar';

interface ReviewsPageProps {
  onNavigate: (route: AppRoute) => void;
}

const FILTERS: Array<'All' | ReviewItem['category']> = ['All', 'Airdrops', 'Staking', 'NFTs'];

export function ReviewsPage({ onNavigate }: ReviewsPageProps) {
  const [filter, setFilter] = useState<'All' | ReviewItem['category']>('All');

  const items =
    filter === 'All'
      ? COMMUNITY_REVIEWS
      : COMMUNITY_REVIEWS.filter((item) => item.category === filter);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="chamfer-tr bg-navy-900 border border-navy-800 p-8 sm:p-12 text-white">
        <p className="font-mono text-xs text-teal-300">/Reviews</p>
        <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
              Stories from recovered wallets
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              How EVM users rescued unclaimed airdrops, staked positions, and NFTs using {BRAND_NAME}.
            </p>
          </div>
          <a
            href={X_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-md bg-lime-400 px-5 text-sm font-semibold text-navy-950 hover:bg-lime-300 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Share on X</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-navy-900 p-1">
          {FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === cat
                  ? 'bg-white dark:bg-navy-800 text-navy-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Showing {items.length} of {COMMUNITY_REVIEWS.length} reports
        </p>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((review) => (
          <figure
            key={review.id}
            className="flex flex-col justify-between rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6"
          >
            <div>
              <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
                {review.category} · {review.date}
              </p>
              <blockquote className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {review.quote.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </blockquote>
            </div>
            <figcaption className="mt-6 flex items-center gap-3 border-t border-slate-100 dark:border-navy-800 pt-4">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 dark:bg-navy-800 font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">
                {review.initials}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-navy-900 dark:text-white truncate">
                  {review.author}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {review.handle}
                </p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-12 rounded-lg border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-900 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
            Need to recover a compromised EVM wallet?
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Generate a fresh sponsor wallet in seconds without sending gas to the attacker.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/dashboard')}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-navy-900 dark:bg-teal-500 px-5 text-sm font-semibold text-white dark:text-navy-950 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Open Dashboard</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </main>
  );
}
