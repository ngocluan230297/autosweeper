import { BRAND_LOGO_PATH, BRAND_NAME } from '../lib/chains';

interface BrandLogoProps {
  variant?: 'header' | 'full';
  className?: string;
}

export function BrandLogo({ variant = 'header', className = '' }: BrandLogoProps) {
  if (variant === 'full') {
    return (
      <div className={`inline-flex items-center justify-center rounded-xl bg-white p-3 ${className}`}>
        <img
          src={BRAND_LOGO_PATH}
          alt={BRAND_NAME}
          referrerPolicy="no-referrer"
          className="h-24 w-24 object-contain"
        />
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white border border-slate-200 dark:border-white/15">
        <img
          src={BRAND_LOGO_PATH}
          alt={`${BRAND_NAME} logo`}
          referrerPolicy="no-referrer"
          className="absolute top-[6%] left-1/2 h-[195%] w-[195%] max-w-none -translate-x-1/2 -translate-y-[16%] object-contain"
        />
      </span>
      <span className="font-display text-lg font-bold tracking-tight text-navy-900 dark:text-white">
        {BRAND_NAME}
      </span>
    </span>
  );
}
