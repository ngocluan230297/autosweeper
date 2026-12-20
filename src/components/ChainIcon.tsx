import { type EvmChainConfig } from '../lib/chains';

interface ChainMonogramProps {
  chain: Pick<EvmChainConfig, 'name' | 'shortName' | 'accentColor'>;
  size?: 'sm' | 'md';
}

export function ChainMonogram({ chain, size = 'md' }: ChainMonogramProps) {
  const dim = size === 'sm' ? 'h-6 w-6 text-[9px]' : 'h-8 w-8 text-[10px]';
  const label = chain.shortName.slice(0, 3).toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-mono font-semibold text-white tracking-tight ${dim}`}
      style={{ backgroundColor: chain.accentColor }}
    >
      {label}
    </span>
  );
}
