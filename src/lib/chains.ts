export const BRAND_NAME = 'Autosweeper';
export const BRAND_LOGO_PATH = '/assets/aistudio/autosweeper-eth-rescue-logo_a2338f50.png';
export const SITE_DOMAIN = 'www.autosweeper.tech';
export const SITE_URL = 'https://www.autosweeper.tech';
export const ALT_SITE_DOMAIN = 'antidrain.tech';
export const ALT_SITE_URL = 'https://antidrain.tech';
export const SITE_DOMAINS = [
  { domain: SITE_DOMAIN, url: SITE_URL },
  { domain: ALT_SITE_DOMAIN, url: ALT_SITE_URL },
] as const;

export function getActiveSiteDomain(): string {
  if (typeof window !== 'undefined' && window.location.hostname) {
    const host = window.location.hostname.toLowerCase().replace(/^www\./, '');
    if (host === ALT_SITE_DOMAIN) return ALT_SITE_DOMAIN;
    if (host === 'autosweeper.tech') return SITE_DOMAIN;
  }
  return SITE_DOMAIN;
}

export function getActiveSiteUrl(): string {
  return `https://${getActiveSiteDomain()}`;
}

export const X_URL = 'https://x.com/Autosweeper_dev';
export const X_HANDLE = '@Autosweeper_dev';

/**
 * Default EIP-7702 delegation contract address configured for Autosweeper.
 */
export const DELEGATION_CONTRACT_ADDRESS =
  '0x5773303A580ebB18179AAE36dC36d29d4604469c' as const;

export const RESCUE_FEE_PERCENT = 20;
export const USER_RECEIVE_PERCENT = 80;

const metaEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
export const ALCHEMY_API_KEY = metaEnv?.VITE_ALCHEMY_API_KEY?.trim() ?? '';

export function buildAlchemyRpcUrl(slug: string, apiKey = ALCHEMY_API_KEY): string | null {
  if (!apiKey || !slug) return null;
  return `https://${slug}.g.alchemy.com/v2/${apiKey}`;
}

export interface EvmChainConfig {
  id: string;
  chainId: number;
  name: string;
  shortName: string;
  nativeSymbol: string;
  nativeDecimals: number;
  rpcUrl: string;
  fallbackRpcUrls: string[];
  explorerUrl: string;
  accentColor: string;
  eip7702Supported: boolean;
  alchemySlug?: string;
  isCustom?: boolean;
}

function withAlchemyRpc(chain: EvmChainConfig): EvmChainConfig {
  const alchemyUrl = chain.alchemySlug ? buildAlchemyRpcUrl(chain.alchemySlug) : null;
  if (!alchemyUrl) return chain;
  return {
    ...chain,
    rpcUrl: alchemyUrl,
    fallbackRpcUrls: [chain.rpcUrl, ...chain.fallbackRpcUrls],
  };
}

export const EVM_CHAINS: EvmChainConfig[] = [
  {
    id: 'ethereum',
    chainId: 1,
    name: 'Ethereum',
    shortName: 'ETH',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    rpcUrl: 'https://ethereum-rpc.publicnode.com',
    fallbackRpcUrls: ['https://cloudflare-eth.com', 'https://rpc.flashbots.net'],
    explorerUrl: 'https://etherscan.io',
    accentColor: '#627EEA',
    eip7702Supported: true,
    alchemySlug: 'eth-mainnet',
  },
  {
    id: 'base',
    chainId: 8453,
    name: 'Base',
    shortName: 'BASE',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    rpcUrl: 'https://base-rpc.publicnode.com',
    fallbackRpcUrls: ['https://mainnet.base.org'],
    explorerUrl: 'https://basescan.org',
    accentColor: '#0052FF',
    eip7702Supported: true,
    alchemySlug: 'base-mainnet',
  },
  {
    id: 'arbitrum',
    chainId: 42161,
    name: 'Arbitrum',
    shortName: 'ARB',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    rpcUrl: 'https://arbitrum-one-rpc.publicnode.com',
    fallbackRpcUrls: ['https://arb1.arbitrum.io/rpc'],
    explorerUrl: 'https://arbiscan.io',
    accentColor: '#28A0F0',
    eip7702Supported: true,
    alchemySlug: 'arb-mainnet',
  },
  {
    id: 'bsc',
    chainId: 56,
    name: 'BSC',
    shortName: 'BSC',
    nativeSymbol: 'BNB',
    nativeDecimals: 18,
    rpcUrl: 'https://bsc-rpc.publicnode.com',
    fallbackRpcUrls: ['https://bsc-dataseed.binance.org'],
    explorerUrl: 'https://bscscan.com',
    accentColor: '#F0B90B',
    eip7702Supported: true,
    alchemySlug: 'bnb-mainnet',
  },
  {
    id: 'optimism',
    chainId: 10,
    name: 'Optimism',
    shortName: 'OP',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    rpcUrl: 'https://optimism-rpc.publicnode.com',
    fallbackRpcUrls: ['https://mainnet.optimism.io'],
    explorerUrl: 'https://optimistic.etherscan.io',
    accentColor: '#FF0420',
    eip7702Supported: true,
    alchemySlug: 'opt-mainnet',
  },
  {
    id: 'polygon',
    chainId: 137,
    name: 'Polygon',
    shortName: 'POL',
    nativeSymbol: 'POL',
    nativeDecimals: 18,
    rpcUrl: 'https://polygon-bor-rpc.publicnode.com',
    fallbackRpcUrls: ['https://polygon-rpc.com'],
    explorerUrl: 'https://polygonscan.com',
    accentColor: '#8247E5',
    eip7702Supported: true,
    alchemySlug: 'polygon-mainnet',
  },
  {
    id: 'monad',
    chainId: 143,
    name: 'Monad',
    shortName: 'MON',
    nativeSymbol: 'MON',
    nativeDecimals: 18,
    rpcUrl: 'https://rpc.monad.xyz',
    fallbackRpcUrls: [],
    explorerUrl: 'https://monadexplorer.com',
    accentColor: '#836EF9',
    eip7702Supported: true,
    alchemySlug: 'monad-mainnet',
  },
  {
    id: 'plume',
    chainId: 98866,
    name: 'Plume',
    shortName: 'PLUME',
    nativeSymbol: 'PLUME',
    nativeDecimals: 18,
    rpcUrl: 'https://rpc.plume.org',
    fallbackRpcUrls: [],
    explorerUrl: 'https://explorer.plume.org',
    accentColor: '#FF5C38',
    eip7702Supported: true,
  },
  {
    id: 'megaeth',
    chainId: 4326,
    name: 'MegaETH',
    shortName: 'MEGA',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    rpcUrl: 'https://mainnet.megaeth.com/rpc',
    fallbackRpcUrls: [],
    explorerUrl: 'https://megaexplorer.xyz',
    accentColor: '#19C3B8',
    eip7702Supported: true,
    alchemySlug: 'megaeth-mainnet',
  },
  {
    id: 'sei',
    chainId: 1329,
    name: 'Sei',
    shortName: 'SEI',
    nativeSymbol: 'SEI',
    nativeDecimals: 18,
    rpcUrl: 'https://evm-rpc.sei-apis.com',
    fallbackRpcUrls: [],
    explorerUrl: 'https://seitrace.com',
    accentColor: '#9E1F19',
    eip7702Supported: true,
    alchemySlug: 'sei-mainnet',
  },
  {
    id: 'ink',
    chainId: 57073,
    name: 'Ink',
    shortName: 'INK',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    rpcUrl: 'https://rpc-gel.inkonchain.com',
    fallbackRpcUrls: [],
    explorerUrl: 'https://explorer.inkonchain.com',
    accentColor: '#7132F5',
    eip7702Supported: true,
    alchemySlug: 'ink-mainnet',
  },
  {
    id: 'unichain',
    chainId: 130,
    name: 'Unichain',
    shortName: 'UNI',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    rpcUrl: 'https://mainnet.unichain.org',
    fallbackRpcUrls: [],
    explorerUrl: 'https://uniscan.xyz',
    accentColor: '#FF007A',
    eip7702Supported: true,
    alchemySlug: 'unichain-mainnet',
  },
  {
    id: 'berachain',
    chainId: 80094,
    name: 'Berachain',
    shortName: 'BERA',
    nativeSymbol: 'BERA',
    nativeDecimals: 18,
    rpcUrl: 'https://rpc.berachain.com',
    fallbackRpcUrls: [],
    explorerUrl: 'https://berascan.com',
    accentColor: '#814625',
    eip7702Supported: true,
    alchemySlug: 'berachain-mainnet',
  },
  {
    id: 'plasma',
    chainId: 9745,
    name: 'Plasma',
    shortName: 'XPL',
    nativeSymbol: 'XPL',
    nativeDecimals: 18,
    rpcUrl: 'https://rpc.plasma.to',
    fallbackRpcUrls: [],
    explorerUrl: 'https://plasmascan.to',
    accentColor: '#16A34A',
    eip7702Supported: true,
    alchemySlug: 'plasma-mainnet',
  },
  {
    id: 'somnia',
    chainId: 5031,
    name: 'Somnia',
    shortName: 'SOMI',
    nativeSymbol: 'SOMI',
    nativeDecimals: 18,
    rpcUrl: 'https://api.infra.mainnet.somnia.network',
    fallbackRpcUrls: [],
    explorerUrl: 'https://explorer.somnia.network',
    accentColor: '#00A89D',
    eip7702Supported: true,
  },
].map(withAlchemyRpc);

export function getChainById(id: string): EvmChainConfig | undefined {
  return EVM_CHAINS.find((c) => c.id === id);
}

export function getExplorerTxUrl(explorerUrl: string, txHash: string): string {
  const base = explorerUrl.replace(/\/+$/, '');
  return `${base}/tx/${txHash}`;
}

export function getExplorerAddressUrl(explorerUrl: string, address: string): string {
  const base = explorerUrl.replace(/\/+$/, '');
  return `${base}/address/${address}`;
}
