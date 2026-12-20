import { Moon, Sun, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { BrandLogo } from './BrandLogo';
import { BRAND_NAME, X_URL } from '../lib/chains';

export type AppRoute =
  | '/'
  | '/dashboard'
  | '/docs'
  | '/reviews'
  | '/refer'
  | '/advanced'
  | '/privacy'
  | '/terms';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute, query?: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function XLogoIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const NAV_LINKS: Array<{ label: string; route: AppRoute }> = [
  { label: 'Reviews', route: '/reviews' },
  { label: 'Docs', route: '/docs' },
  { label: 'Refer', route: '/refer' },
  { label: 'Advanced', route: '/advanced' },
];

export function Navbar({ route, onNavigate, isDark, onToggleTheme }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (target: AppRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-navy-700/80 bg-white/95 dark:bg-navy-950/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          aria-label={`${BRAND_NAME} home`}
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:rounded-md"
        >
          <BrandLogo variant="header" />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {NAV_LINKS.map((item) => {
            const active = route === item.route;
            return (
              <a
                key={item.route}
                href={`#${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.route);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'border-teal-500 text-navy-900 dark:text-white'
                    : 'border-transparent hover:text-navy-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme + X + Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 text-navy-900 dark:text-slate-200 hover:border-teal-500 dark:hover:border-teal-400 transition-colors cursor-pointer shrink-0"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href={X_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${BRAND_NAME} on X`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 text-navy-900 dark:text-slate-200 hover:border-teal-500 dark:hover:border-teal-400 transition-colors shrink-0"
          >
            <XLogoIcon className="h-3.5 w-3.5" />
          </a>

          {route !== '/dashboard' && (
            <a
              href="#/dashboard"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/dashboard');
              }}
              className="hidden sm:inline-flex h-9 items-center justify-center rounded-md bg-navy-900 dark:bg-teal-500 px-4 text-xs font-semibold text-white dark:text-navy-950 hover:bg-teal-600 dark:hover:bg-teal-400 transition-colors whitespace-nowrap shrink-0"
            >
              Launch App
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-md border border-slate-200 dark:border-navy-700 text-navy-900 dark:text-slate-200 cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile nav drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-950 px-4 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.route}
                href={`#${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.route);
                }}
                className={`rounded-md px-3 py-2.5 text-sm font-medium ${
                  route === item.route
                    ? 'bg-teal-50 dark:bg-navy-800 text-teal-600 dark:text-teal-400'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-navy-900'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#/dashboard"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/dashboard');
              }}
              className="mt-2 inline-flex h-11 items-center justify-center rounded-md bg-navy-900 dark:bg-teal-500 px-4 text-sm font-semibold text-white dark:text-navy-950"
            >
              Launch Rescue App
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
