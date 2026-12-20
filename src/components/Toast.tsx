import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export interface ToastNotice {
  id: number;
  tone: 'success' | 'error' | 'info';
  message: string;
}

interface ToastBannerProps {
  notice: ToastNotice | null;
  onDismiss: () => void;
}

export function ToastBanner({ notice, onDismiss }: ToastBannerProps) {
  if (!notice) return null;

  const styles =
    notice.tone === 'success'
      ? 'border-teal-500/40 bg-teal-50 dark:bg-navy-800 text-navy-900 dark:text-teal-200'
      : notice.tone === 'error'
        ? 'border-red-500/40 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200'
        : 'border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-800 text-navy-900 dark:text-slate-100';

  const Icon =
    notice.tone === 'success'
      ? CheckCircle2
      : notice.tone === 'error'
        ? AlertTriangle
        : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${styles}`}
    >
      <Icon className="h-4 w-4 shrink-0 mt-0.5" />
      <p className="flex-1 leading-snug">{notice.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="shrink-0 opacity-70 hover:opacity-100 cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
