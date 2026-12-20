import {
  RESCUE_FEE_PERCENT,
  DELEGATION_CONTRACT_ADDRESS,
} from './chains';

export const EIP7702_PREFIX = '0xef0100';

export function isValidAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}

export function normalizePrivateKey(value: string): `0x${string}` | null {
  const trimmed = value.trim();
  const hex = trimmed.startsWith('0x') || trimmed.startsWith('0X')
    ? trimmed.slice(2)
    : trimmed;
  if (!/^[a-fA-F0-9]{64}$/.test(hex)) {
    return null;
  }
  return `0x${hex.toLowerCase()}` as `0x${string}`;
}

export function isValidHexData(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const hex = trimmed.startsWith('0x') || trimmed.startsWith('0X')
    ? trimmed.slice(2)
    : trimmed;
  return hex.length > 0 && hex.length % 2 === 0 && /^[a-fA-F0-9]+$/.test(hex);
}

export function normalizeHexData(value: string): `0x${string}` | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const normalized = trimmed.startsWith('0x') || trimmed.startsWith('0X')
    ? `0x${trimmed.slice(2).toLowerCase()}`
    : `0x${trimmed.toLowerCase()}`;
  return isValidHexData(normalized) ? (normalized as `0x${string}`) : null;
}

export function isValidRpcUrl(value: string): boolean {
  const trimmed = value.trim();
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function truncateAddress(address: string, head = 6, tail = 4): string {
  if (!address) return '';
  if (address.length <= head + tail + 2) return address;
  return `${address.slice(0, head)}…${address.slice(-tail)}`;
}

/**
 * EIP-7702 delegates an EOA by storing bytecode: 0xef0100 || 20-byte address.
 */
export function parseEip7702Delegation(bytecode: string | null | undefined): {
  isDelegated: boolean;
  delegateAddress: string | null;
  matchesAutosweeper: boolean;
} {
  if (!bytecode || bytecode === '0x') {
    return { isDelegated: false, delegateAddress: null, matchesAutosweeper: false };
  }
  const normalized = bytecode.toLowerCase();
  if (normalized.startsWith(EIP7702_PREFIX) && normalized.length >= 48) {
    const delegateAddress = `0x${normalized.slice(8, 48)}`;
    return {
      isDelegated: true,
      delegateAddress,
      matchesAutosweeper:
        delegateAddress.toLowerCase() === DELEGATION_CONTRACT_ADDRESS.toLowerCase(),
    };
  }
  return { isDelegated: false, delegateAddress: null, matchesAutosweeper: false };
}

export interface FeeSplit {
  grossAmount: number;
  feeAmount: number;
  netUserAmount: number;
  feePercent: number;
}

export function calculateRescueFeeSplit(
  grossAmount: number,
  assetCategory: 'token' | 'native' | 'nft'
): FeeSplit {
  const safeGross = Number.isFinite(grossAmount) && grossAmount > 0 ? grossAmount : 0;
  if (assetCategory === 'nft') {
    return {
      grossAmount: safeGross,
      feeAmount: 0,
      netUserAmount: safeGross,
      feePercent: 0,
    };
  }
  const feeAmount = safeGross * (RESCUE_FEE_PERCENT / 100);
  const netUserAmount = safeGross - feeAmount;
  return {
    grossAmount: safeGross,
    feeAmount,
    netUserAmount,
    feePercent: RESCUE_FEE_PERCENT,
  };
}

export function calculateMaxWithdrawableWei(
  balanceWei: bigint,
  gasPriceWei: bigint,
  gasLimit: bigint = 21000n
): bigint {
  const feeWei = gasPriceWei * gasLimit;
  if (balanceWei <= feeWei) return 0n;
  return balanceWei - feeWei;
}

export function calculateGasMultiplierWei(baseGasPriceWei: bigint, multiplier: number): bigint {
  const safeMultiplier = Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;
  const scaledBps = BigInt(Math.round(safeMultiplier * 100));
  return (baseGasPriceWei * scaledBps) / 100n;
}

export function formatTokenAmount(raw: bigint, decimals: number, maxFractionDigits = 6): string {
  if (raw === 0n) return '0';
  const negative = raw < 0n;
  const abs = negative ? -raw : raw;
  const divisor = 10n ** BigInt(decimals);
  const whole = abs / divisor;
  const fraction = abs % divisor;
  if (fraction === 0n || maxFractionDigits <= 0) {
    return `${negative ? '-' : ''}${whole.toString()}`;
  }
  const fractionStr = fraction
    .toString()
    .padStart(decimals, '0')
    .slice(0, maxFractionDigits)
    .replace(/0+$/, '');
  if (!fractionStr) {
    return `${negative ? '-' : ''}${whole.toString()}`;
  }
  return `${negative ? '-' : ''}${whole.toString()}.${fractionStr}`;
}

export function formatCountdown(targetTimestampMs: number, nowMs: number = Date.now()): {
  isReady: boolean;
  label: string;
} {
  const diff = targetTimestampMs - nowMs;
  if (diff <= 0) {
    return { isReady: true, label: 'Ready to execute' };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) {
    return { isReady: false, label: `${days}d ${hours}h ${minutes}m` };
  }
  if (hours > 0) {
    return { isReady: false, label: `${hours}h ${minutes}m ${seconds}s` };
  }
  return { isReady: false, label: `${minutes}m ${seconds}s` };
}

export function generateReferralCode(seed?: string): string {
  const clean = (seed ?? '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 6);
  const fallback = 'AUTO';
  const prefix = clean.length >= 3 ? clean : fallback;
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 4; i++) {
      suffix += chars[bytes[i] % chars.length];
    }
  } else {
    suffix = '7702';
  }
  return `${prefix}-${suffix}`;
}

export function encodeErc20TransferCalldata(recipient: string, amount: bigint): `0x${string}` {
  const selector = 'a9059cbb';
  const addr = recipient.toLowerCase().replace(/^0x/, '').padStart(64, '0');
  const amt = amount.toString(16).padStart(64, '0');
  return `0x${selector}${addr}${amt}`;
}

export function encodeErc721SafeTransferCalldata(
  from: string,
  to: string,
  tokenId: bigint
): `0x${string}` {
  // safeTransferFrom(address,address,uint256)
  const selector = '42842e0e';
  const fromPad = from.toLowerCase().replace(/^0x/, '').padStart(64, '0');
  const toPad = to.toLowerCase().replace(/^0x/, '').padStart(64, '0');
  const idPad = tokenId.toString(16).padStart(64, '0');
  return `0x${selector}${fromPad}${toPad}${idPad}`;
}

export function encodeErc1155SafeTransferCalldata(
  from: string,
  to: string,
  tokenId: bigint,
  amount: bigint
): `0x${string}` {
  // safeTransferFrom(address,address,uint256,uint256,bytes)
  const selector = 'f242432a';
  const fromPad = from.toLowerCase().replace(/^0x/, '').padStart(64, '0');
  const toPad = to.toLowerCase().replace(/^0x/, '').padStart(64, '0');
  const idPad = tokenId.toString(16).padStart(64, '0');
  const amtPad = amount.toString(16).padStart(64, '0');
  const offsetPad = (160).toString(16).padStart(64, '0'); // 5 * 32 bytes
  const emptyBytesLen = '0'.padStart(64, '0');
  return `0x${selector}${fromPad}${toPad}${idPad}${amtPad}${offsetPad}${emptyBytesLen}`;
}

export interface SponsorWalletRecord {
  address: `0x${string}`;
  privateKey: `0x${string}`;
  createdAt: number;
  source: 'generated' | 'imported';
}

export interface RescueHistoryItem {
  id: string;
  timestamp: number;
  chainId: number;
  chainName: string;
  operation: 'claim_transfer' | 'transfer_tokens' | 'rescue_nfts' | 'contract_interaction' | 'withdraw_gas';
  delegationContract: string;
  compromisedAddress?: string;
  recipientAddress: string;
  status: 'submitted' | 'confirmed' | 'scheduled' | 'failed';
  txHash?: string;
  explorerUrl?: string;
  summary: string;
}

export interface ScheduledRescueItem {
  id: string;
  createdAt: number;
  executeAtMs: number;
  chainId: string;
  chainName: string;
  operation: 'claim_transfer' | 'transfer_tokens' | 'rescue_nfts' | 'contract_interaction';
  targetContract: string;
  recipientAddress: string;
  calldataPreview: string;
  notes: string;
}

export const STORAGE_KEYS = {
  sponsor: 'autosweeper_sponsor_wallet_v1',
  history: 'autosweeper_rescue_history_v1',
  scheduled: 'autosweeper_scheduled_rescues_v1',
  theme: 'autosweeper_theme_v1',
  referral: 'autosweeper_referral_code_v1',
  delegationOverride: 'autosweeper_delegation_override_v1',
} as const;
