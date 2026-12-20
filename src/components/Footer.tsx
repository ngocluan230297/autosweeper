import { ArrowUpRight } from 'lucide-react';
import { BRAND_NAME, SITE_DOMAINS, X_HANDLE, X_URL } from '../lib/chains';
import { BrandLogo } from './BrandLogo';
import { type AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const link = (target: AppRoute, label: string) => (
    <a
      href={`#${target}`}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(target);
      }}
      className="text-sm text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
    >
      {label}
    </a>
  );

  return (
    <footer
      aria-label="Site footer"
      className="border-t border-slate-200 dark:border-navy-700/80 bg-[#f4f7f7] dark:bg-navy-900"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 dark:text-white text-balance">
              Ready to rescue what is left?
            </h2>
            <p className="max-w-md text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Do not send another cent of gas to a compromised wallet. Start a sponsored EIP-7702 rescue and pull your tokens, NFTs, and airdrops straight to safety.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/dashboard')}
                className="inline-flex h-11 items-center gap-3 rounded-md bg-navy-900 dark:bg-teal-500 pl-5 pr-2 text-sm font-semibold text-white dark:text-navy-950 hover:bg-navy-800 dark:hover:bg-teal-400 transition-colors cursor-pointer"
              >
                <span>Start a Rescue</span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-lime-400 text-navy-950">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
            <p className="pt-2 text-xs text-slate-500 dark:text-slate-400">
              Build by Luân
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-8"
          >
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Navigation</p>
              <ul className="space-y-2.5">
                <li>{link('/', 'Home')}</li>
                <li>{link('/dashboard', 'Dashboard')}</li>
                <li>{link('/docs', 'Docs')}</li>
                <li>{link('/reviews', 'Reviews')}</li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Resources</p>
              <ul className="space-y-2.5">
                <li>{link('/refer', 'Refer')}</li>
                <li>{link('/advanced', 'Advanced')}</li>
                <li>{link('/privacy', 'Privacy')}</li>
                <li>{link('/terms', 'Terms')}</li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Follow us</p>
              <ul className="space-y-2.5">
                {SITE_DOMAINS.map(({ domain, url }) => (
                  <li key={domain}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
                    >
                      <span>{domain}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={X_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
                  >
                    <span>X · {X_HANDLE}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-200 dark:border-navy-700 pt-6">
          <BrandLogo variant="header" />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved. Client-side EVM recovery via EIP-7702.
          </p>
        </div>
      </div>
    </footer>
  );
}
