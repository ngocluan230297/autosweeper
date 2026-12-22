export const TESTCLAIM_ABI = [
  {
    inputs: [
      { internalType: 'address', name: 'initialOwner', type: 'address' },
      { internalType: 'address', name: 'initialFeeWallet', type: 'address' },
    ],
    stateMutability: 'nonpayable',
    type: 'constructor',
  },
  { inputs: [], name: 'AccountIsBlocked', type: 'error' },
  { inputs: [], name: 'ClaimFailed', type: 'error' },
  { inputs: [], name: 'ContractPaused', type: 'error' },
  { inputs: [{ internalType: 'bytes', name: 'reason', type: 'bytes' }], name: 'ExecuteFailed', type: 'error' },
  { inputs: [], name: 'InvalidClaimTarget', type: 'error' },
  { inputs: [], name: 'InvalidNFT', type: 'error' },
  { inputs: [], name: 'InvalidRecipient', type: 'error' },
  { inputs: [], name: 'InvalidReferrerBps', type: 'error' },
  { inputs: [], name: 'InvalidSignature', type: 'error' },
  { inputs: [], name: 'InvalidToken', type: 'error' },
  { inputs: [], name: 'NoBalance', type: 'error' },
  { inputs: [], name: 'NotDelegatedTotestclaim', type: 'error' },
  { inputs: [], name: 'Reentrancy', type: 'error' },
  { inputs: [], name: 'SelfRecipient', type: 'error' },
  { inputs: [], name: 'SignatureExpired', type: 'error' },
  { inputs: [], name: 'TooManyNFTs', type: 'error' },
  { inputs: [], name: 'TooManyTokens', type: 'error' },
  { inputs: [], name: 'TransferFailed', type: 'error' },
  { inputs: [], name: 'Unauthorized', type: 'error' },
  {
    anonymous: false,
    inputs: [{ indexed: true, internalType: 'address', name: 'account', type: 'address' }],
    name: 'AccountBlocked',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [{ indexed: true, internalType: 'address', name: 'account', type: 'address' }],
    name: 'AccountUnblocked',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'account', type: 'address' },
      { indexed: true, internalType: 'address', name: 'claimTarget', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'value', type: 'uint256' },
    ],
    name: 'Claimed',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'previousFeeWallet', type: 'address' },
      { indexed: true, internalType: 'address', name: 'newFeeWallet', type: 'address' },
    ],
    name: 'FeeWalletUpdated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'account', type: 'address' },
      { indexed: true, internalType: 'address', name: 'safeRecipient', type: 'address' },
      { indexed: true, internalType: 'address', name: 'token', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'tokenId', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'amount', type: 'uint256' },
      { indexed: false, internalType: 'uint8', name: 'standard', type: 'uint8' },
    ],
    name: 'NFTRescued',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'previousOwner', type: 'address' },
      { indexed: true, internalType: 'address', name: 'newOwner', type: 'address' },
    ],
    name: 'OwnershipTransferred',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [{ indexed: true, internalType: 'address', name: 'account', type: 'address' }],
    name: 'Paused',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'referrer', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'bps', type: 'uint256' },
    ],
    name: 'ReferrerBpsUpdated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'account', type: 'address' },
      { indexed: true, internalType: 'address', name: 'safeRecipient', type: 'address' },
      { indexed: true, internalType: 'address', name: 'token', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'userAmount', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'protocolFee', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'referrerFee', type: 'uint256' },
    ],
    name: 'Rescued',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [{ indexed: true, internalType: 'address', name: 'account', type: 'address' }],
    name: 'Unpaused',
    type: 'event',
  },
  { stateMutability: 'payable', type: 'fallback' },
  {
    inputs: [],
    name: 'BPS_DENOM',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'FEE_BPS',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'MAX_NFTS',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'MAX_TOKENS',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'NAME',
    outputs: [{ internalType: 'string', name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'REFERRER_BPS',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'STD_ERC1155',
    outputs: [{ internalType: 'uint8', name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'STD_ERC721',
    outputs: [{ internalType: 'uint8', name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'VERSION',
    outputs: [{ internalType: 'string', name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'account', type: 'address' },
      { internalType: 'address', name: 'sponsor', type: 'address' },
    ],
    name: 'accountNonces',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'account', type: 'address' }],
    name: 'blockAccount',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'account', type: 'address' }],
    name: 'blocked',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'safeRecipient', type: 'address' },
      { internalType: 'address[]', name: 'tokens', type: 'address[]' },
      { internalType: 'address', name: 'fw', type: 'address' },
      { internalType: 'address', name: 'referrer', type: 'address' },
      { internalType: 'uint256', name: 'refBps', type: 'uint256' },
    ],
    name: 'executeMoveERC20',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'safeRecipient', type: 'address' },
      {
        components: [
          { internalType: 'address', name: 'token', type: 'address' },
          { internalType: 'uint256', name: 'tokenId', type: 'uint256' },
          { internalType: 'uint256', name: 'amount', type: 'uint256' },
          { internalType: 'uint8', name: 'standard', type: 'uint8' },
        ],
        internalType: 'struct testclaim.NFTItem[]',
        name: 'nfts',
        type: 'tuple[]',
      },
    ],
    name: 'executeMoveNFT',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      {
        components: [
          { internalType: 'address', name: 'safeRecipient', type: 'address' },
          { internalType: 'address[]', name: 'tokens', type: 'address[]' },
          {
            components: [
              { internalType: 'address', name: 'token', type: 'address' },
              { internalType: 'uint256', name: 'tokenId', type: 'uint256' },
              { internalType: 'uint256', name: 'amount', type: 'uint256' },
              { internalType: 'uint8', name: 'standard', type: 'uint8' },
            ],
            internalType: 'struct testclaim.NFTItem[]',
            name: 'nfts',
            type: 'tuple[]',
          },
          { internalType: 'address', name: 'claimTarget', type: 'address' },
          { internalType: 'bytes', name: 'claimData', type: 'bytes' },
          { internalType: 'address', name: 'referrer', type: 'address' },
          { internalType: 'uint256', name: 'deadline', type: 'uint256' },
        ],
        internalType: 'struct testclaim.RescueRequest',
        name: 'req',
        type: 'tuple',
      },
      { internalType: 'address', name: 'fw', type: 'address' },
      { internalType: 'address', name: 'referrer', type: 'address' },
      { internalType: 'uint256', name: 'refBps', type: 'uint256' },
    ],
    name: 'executeRescue',
    outputs: [{ internalType: 'bool', name: 'feeCollected', type: 'bool' }],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'feeWallet',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'account', type: 'address' }],
    name: 'firstRescued',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'account', type: 'address' },
      { internalType: 'address', name: 'sponsor', type: 'address' },
    ],
    name: 'getNonce',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'bytes32', name: 'hash', type: 'bytes32' },
      { internalType: 'bytes', name: 'signature', type: 'bytes' },
    ],
    name: 'isValidSignature',
    outputs: [{ internalType: 'bytes4', name: '', type: 'bytes4' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'account', type: 'address' },
      { internalType: 'address', name: 'safeRecipient', type: 'address' },
      { internalType: 'address[]', name: 'tokens', type: 'address[]' },
      { internalType: 'address', name: 'referrer', type: 'address' },
      { internalType: 'uint256', name: 'deadline', type: 'uint256' },
      { internalType: 'bytes', name: 'signature', type: 'bytes' },
    ],
    name: 'moveERC20',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'account', type: 'address' },
      { internalType: 'address', name: 'safeRecipient', type: 'address' },
      {
        components: [
          { internalType: 'address', name: 'token', type: 'address' },
          { internalType: 'uint256', name: 'tokenId', type: 'uint256' },
          { internalType: 'uint256', name: 'amount', type: 'uint256' },
          { internalType: 'uint8', name: 'standard', type: 'uint8' },
        ],
        internalType: 'struct testclaim.NFTItem[]',
        name: 'nfts',
        type: 'tuple[]',
      },
      { internalType: 'address', name: 'referrer', type: 'address' },
      { internalType: 'uint256', name: 'deadline', type: 'uint256' },
      { internalType: 'bytes', name: 'signature', type: 'bytes' },
    ],
    name: 'moveNFT',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: '', type: 'address' },
      { internalType: 'address', name: '', type: 'address' },
      { internalType: 'uint256[]', name: '', type: 'uint256[]' },
      { internalType: 'uint256[]', name: '', type: 'uint256[]' },
      { internalType: 'bytes', name: '', type: 'bytes' },
    ],
    name: 'onERC1155BatchReceived',
    outputs: [{ internalType: 'bytes4', name: '', type: 'bytes4' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: '', type: 'address' },
      { internalType: 'address', name: '', type: 'address' },
      { internalType: 'uint256', name: '', type: 'uint256' },
      { internalType: 'uint256', name: '', type: 'uint256' },
      { internalType: 'bytes', name: '', type: 'bytes' },
    ],
    name: 'onERC1155Received',
    outputs: [{ internalType: 'bytes4', name: '', type: 'bytes4' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: '', type: 'address' },
      { internalType: 'address', name: '', type: 'address' },
      { internalType: 'uint256', name: '', type: 'uint256' },
      { internalType: 'bytes', name: '', type: 'bytes' },
    ],
    name: 'onERC721Received',
    outputs: [{ internalType: 'bytes4', name: '', type: 'bytes4' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'owner',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  { inputs: [], name: 'pause', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  {
    inputs: [],
    name: 'paused',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'referrer', type: 'address' }],
    name: 'referrerBps',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'account', type: 'address' },
      {
        components: [
          { internalType: 'address', name: 'safeRecipient', type: 'address' },
          { internalType: 'address[]', name: 'tokens', type: 'address[]' },
          {
            components: [
              { internalType: 'address', name: 'token', type: 'address' },
              { internalType: 'uint256', name: 'tokenId', type: 'uint256' },
              { internalType: 'uint256', name: 'amount', type: 'uint256' },
              { internalType: 'uint8', name: 'standard', type: 'uint8' },
            ],
            internalType: 'struct testclaim.NFTItem[]',
            name: 'nfts',
            type: 'tuple[]',
          },
          { internalType: 'address', name: 'claimTarget', type: 'address' },
          { internalType: 'bytes', name: 'claimData', type: 'bytes' },
          { internalType: 'address', name: 'referrer', type: 'address' },
          { internalType: 'uint256', name: 'deadline', type: 'uint256' },
        ],
        internalType: 'struct testclaim.RescueRequest',
        name: 'req',
        type: 'tuple',
      },
      { internalType: 'bytes', name: 'signature', type: 'bytes' },
    ],
    name: 'rescue',
    outputs: [],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'newFeeWallet', type: 'address' }],
    name: 'setFeeWallet',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'referrer', type: 'address' },
      { internalType: 'uint256', name: 'bps', type: 'uint256' },
    ],
    name: 'setReferrerBps',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'bytes4', name: 'interfaceId', type: 'bytes4' }],
    name: 'supportsInterface',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'pure',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'newOwner', type: 'address' }],
    name: 'transferOwnership',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'account', type: 'address' }],
    name: 'unblockAccount',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  { inputs: [], name: 'unpause', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  { stateMutability: 'payable', type: 'receive' },
] as const;

export const TESTCLAIM_EIP712_NAME = 'testclaimWeb';
export const TESTCLAIM_EIP712_VERSION = '1';
export const TESTCLAIM_ZERO_ADDRESS = '0x0000000000000000000000000000000000000000' as const;
export const TESTCLAIM_STD_ERC721 = 1 as const;
export const TESTCLAIM_STD_ERC1155 = 2 as const;
export const TESTCLAIM_DEFAULT_DEADLINE_SECONDS = 3600;

export const TESTCLAIM_DOMAIN_TYPEHASH =
  '0x8b73c3c69bb8fe3d512ecc4cf759cc79239f7b179b0ffacaa9a75d522b39400f' as const;
export const TESTCLAIM_NFT_ITEM_TYPEHASH =
  '0x995ac7f53f5c895cdde2cfe8473635059d6fc54746a090d0b23e6084458013ce' as const;
export const TESTCLAIM_TRANSFER_TOKEN_TYPEHASH =
  '0xa6d6cde57b71f46e3de0022c147be67ee7197f1ca1d1d677395e10fc74cfcd1b' as const;
export const TESTCLAIM_MOVE_NFT_TYPEHASH =
  '0x6ca6fb20b86413fdbcfc815a0dad10e28e081164aeeaa465002822e9b2c8ea2a' as const;
export const TESTCLAIM_RESCUE_TYPEHASH =
  '0xbec1920be1ea42b57d5a045870c23cbe386347d42ce72398be57395654c94767' as const;

export interface TestclaimNftItem {
  token: `0x${string}`;
  tokenId: bigint;
  amount: bigint;
  standard: number;
}

export interface TestclaimRescueRequest {
  safeRecipient: `0x${string}`;
  tokens: `0x${string}`[];
  nfts: TestclaimNftItem[];
  claimTarget: `0x${string}`;
  claimData: `0x${string}`;
  referrer: `0x${string}`;
  deadline: bigint;
}

export const TESTCLAIM_ERROR_MESSAGES: Record<string, string> = {
  AccountIsBlocked: 'This compromised wallet address is blocked by the delegation contract.',
  ClaimFailed: 'The target claim/interaction call reverted on-chain.',
  ContractPaused: 'The delegation contract is currently paused.',
  ExecuteFailed: 'Delegated batch execution failed on the compromised wallet.',
  InvalidClaimTarget: 'Invalid target claim contract address.',
  InvalidNFT: 'One of the NFT items is invalid or missing.',
  InvalidRecipient: 'Safe recipient address is invalid.',
  InvalidReferrerBps: 'Referrer BPS configuration is invalid.',
  InvalidSignature: 'Contract rejected the signature (InvalidSignature). Check the EIP-712/hash format.',
  InvalidToken: 'One of the ERC-20 token addresses is invalid.',
  NoBalance: 'No rescuable balance found for the specified assets.',
  NotDelegatedTotestclaim: 'The compromised wallet is not delegated to the testclaim contract.',
  Reentrancy: 'Reentrancy guard triggered.',
  SelfRecipient: 'Safe recipient cannot be the same as the compromised wallet.',
  SignatureExpired: 'Rescue signature expired before mining. Please retry.',
  TooManyNFTs: 'Too many NFTs in one batch (exceeds MAX_NFTS).',
  TooManyTokens: 'Too many tokens in one batch (exceeds MAX_TOKENS).',
  TransferFailed: 'Token or native transfer reverted.',
  Unauthorized: 'Caller is not authorized for this contract action.',
};
