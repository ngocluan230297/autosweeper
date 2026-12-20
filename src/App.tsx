import { useEffect, useState } from 'react';
import { Navbar, type AppRoute } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastBanner, type ToastNotice } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { DashboardPage, type DashboardTab } from './pages/DashboardPage';
import { DocsPage } from './pages/DocsPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { ReferPage } from './pages/ReferPage';
import { AdvancedPage } from './pages/AdvancedPage';
import { LegalPage } from './pages/LegalPage';
import { STORAGE_KEYS } from './lib/evmUtils';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/dashboard',
  '/docs',
  '/reviews',
  '/refer',
  '/advanced',
  '/privacy',
  '/terms',
];

function parseHashRoute(): { route: AppRoute; tab?: DashboardTab } {
  if (typeof window === 'undefined') return { route: '/' };
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const normalized = (pathPart || '/') as AppRoute;
  const route: AppRoute = VALID_ROUTES.includes(normalized) ? normalized : '/';
  let tab: DashboardTab | undefined;
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    const t = params.get('tab');
    if (t === 'generate' || t === 'rescue' || t === 'withdraw') {
      tab = t;
    }
  }
  return { route, tab };
}

export default function App() {
  const [{ route, tab }, setRouteState] = useState(() => parseHashRoute());
  const [customRpcFromAdvanced, setCustomRpcFromAdvanced] = useState<string | undefined>(
    undefined
  );
  const [notice, setNotice] = useState<ToastNotice | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    const onHashChange = () => {
      setRouteState(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const notify = (tone: ToastNotice['tone'], message: string) => {
    const id = Date.now();
    setNotice({ id, tone, message });
    window.setTimeout(() => {
      setNotice((curr) => (curr && curr.id === id ? null : curr));
    }, 4500);
  };

  const navigate = (nextRoute: AppRoute, query?: string) => {
    const hash = query ? `#${nextRoute}?${query}` : `#${nextRoute}`;
    window.location.hash = hash;
    setRouteState(parseHashRoute());
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-navy-950 text-navy-900 dark:text-slate-100 transition-colors">
      <Navbar
        route={route}
        onNavigate={navigate}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <div className="flex-1">
        {route === '/' && <HomePage onNavigate={navigate} />}
        {route === '/dashboard' && (
          <DashboardPage
            initialTab={tab ?? 'generate'}
            customRpcInitial={customRpcFromAdvanced}
            onNotify={notify}
          />
        )}
        {route === '/docs' && <DocsPage onNavigate={navigate} />}
        {route === '/reviews' && <ReviewsPage onNavigate={navigate} />}
        {route === '/refer' && <ReferPage />}
        {route === '/advanced' && (
          <AdvancedPage
            onNavigate={navigate}
            onSelectCustomRpc={(rpcUrl) => setCustomRpcFromAdvanced(rpcUrl)}
          />
        )}
        {route === '/privacy' && <LegalPage mode="privacy" />}
        {route === '/terms' && <LegalPage mode="terms" />}
      </div>

      <Footer onNavigate={navigate} />
      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />
    </div>
  );
}
