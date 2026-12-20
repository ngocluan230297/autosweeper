import { BRAND_NAME, DELEGATION_CONTRACT_ADDRESS } from './chains';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'basics' | 'rescue' | 'security' | 'fees';
}

export interface ReviewItem {
  id: string;
  author: string;
  handle: string;
  date: string;
  category: 'Airdrops' | 'Staking' | 'NFTs';
  quote: string[];
  initials: string;
}

export const PROBLEM_POINTS = [
  'A sweeper bot steals any native gas you send within seconds.',
  'Claiming an airdrop normally lets the drainer take the payout immediately.',
  'Staked ERC-20 positions and NFTs are still recoverable in the wallet.',
  'Sending a claim and a transfer in separate transactions gives the bot its window.',
];

export const HOW_IT_WORKS_STEPS = [
  {
    index: '/01',
    title: 'Generate a Sponsor',
    description:
      'Create a fresh EVM sponsor wallet locally in your browser. It pays gas on behalf of the compromised wallet so you never fund the hacked address.',
  },
  {
    index: '/02',
    title: 'Fund the Gas',
    description:
      'Send a small amount of native gas (ETH, BNB, POL, etc.) to your sponsor wallet — never to the compromised wallet the sweeper bot is watching.',
  },
  {
    index: '/03',
    title: 'Build the Batch',
    description:
      `Choose Claim & Transfer, Transfer Tokens, Rescue NFTs, or Contract Interaction. ${BRAND_NAME} bundles operations via EIP-7702 using delegation contract ${DELEGATION_CONTRACT_ADDRESS.slice(0, 8)}…${DELEGATION_CONTRACT_ADDRESS.slice(-4)}.`,
  },
  {
    index: '/04',
    title: 'Execute Atomically',
    description:
      'The claim and its transfer land in the same single transaction, sending your recovered assets to your safe wallet before the sweeper bot can react.',
  },
];

export const COMPARISON_AUTOSWEEPER = [
  'A separate sponsor wallet pays all network gas',
  'Claim and transfer happen in one atomic transaction',
  'Private keys stay in your browser and never leave your device',
  '15 EVM networks plus any custom EIP-7702 chain',
  'Supports ERC-20 claims, unstaking calls, ERC-721 and ERC-1155',
  'Schedule a rescue for when an airdrop claim window opens',
];

export const COMPARISON_MANUAL = [
  'Gas sent directly to the hacked wallet gets swept instantly',
  'Claiming and moving tokens require separate transactions',
  'Automated drainer bots react far faster than manual clicks',
  'Forced to attempt one token and one network at a time',
  'Every reverted or front-run attempt wastes more gas',
  'The attacker keeps whatever assets you could not move',
];

export const COMMUNITY_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Daniel Park',
    handle: '@dpark_eth',
    date: 'Nov 2026',
    category: 'Airdrops',
    initials: 'DP',
    quote: [
      'A sweeper bot had been camping my old Arbitrum wallet for months, taking every cent of ETH I accidentally bridged over.',
      'Bundled the airdrop claim and transfer with Autosweeper using a sponsor wallet and pulled 80% straight to my hardware wallet in one block.',
    ],
  },
  {
    id: 'rev-2',
    author: 'Minh Nguyen',
    handle: '@minh_defi',
    date: 'Oct 2026',
    category: 'Staking',
    initials: 'MN',
    quote: [
      'My compromised mainnet address still had a pending unstake waiting out its cooldown period.',
      'Ran the contract interaction call sponsored from a fresh wallet, checked the EIP-7702 status on Base afterward, and reclaimed the leftover gas cleanly.',
    ],
  },
  {
    id: 'rev-3',
    author: 'Hannah Ortiz',
    handle: '@hortiz_nft',
    date: 'Oct 2026',
    category: 'NFTs',
    initials: 'HO',
    quote: [
      'Thought my ERC-721 collection was trapped forever after a key leak.',
      'Transferred four NFTs out in full with zero protocol fee and only paid a few cents of L2 gas from the sponsor wallet.',
    ],
  },
  {
    id: 'rev-4',
    author: 'Tomasz Kowalski',
    handle: '@tkowalski_dev',
    date: 'Sep 2026',
    category: 'Airdrops',
    initials: 'TK',
    quote: [
      'Love that there is no Solana clutter or extra browser downloads to trust.',
      'Checked the delegation contract address directly on the Advanced RPC inspector before signing a single EIP-7702 payload.',
    ],
  },
  {
    id: 'rev-5',
    author: 'Claire Bennett',
    handle: '@claireb_onchain',
    date: 'Sep 2026',
    category: 'Staking',
    initials: 'CB',
    quote: [
      'The hex data extractor guide saved me from making a costly calldata mistake on an Optimism reward claim.',
      'Pre-flight simulation clearly showed the 80/20 split and gas estimate before I broadcast.',
    ],
  },
  {
    id: 'rev-6',
    author: 'Kenji Sato',
    handle: '@kenji_evm',
    date: 'Aug 2026',
    category: 'NFTs',
    initials: 'KS',
    quote: [
      'Works smoothly on custom EIP-7702 RPCs too. Checked chain support in seconds and swept ERC-1155 passes to cold storage.',
      'Withdrew unused ETH from the sponsor wallet immediately afterward.',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'basics',
    question: `What is ${BRAND_NAME}?`,
    answer: `${BRAND_NAME} is a client-side EVM wallet recovery tool that helps you rescue airdrop tokens, staked assets, ERC-20 balances, and NFTs from hacked or compromised wallets. It uses EIP-7702 atomic batch execution paid by a separate sponsor wallet so sweeper bots cannot front-run your rescue.`,
  },
  {
    id: 'faq-2',
    category: 'basics',
    question: 'What should I do if my EVM wallet is hacked?',
    answer: `Stop sending any gas or tokens to the compromised wallet immediately — sweeper bots drain incoming native gas within seconds. Instead: (1) Open the ${BRAND_NAME} Dashboard, (2) Generate a fresh sponsor wallet and fund it with a small amount of gas, and (3) Execute a sponsored rescue to move remaining assets directly to a new hardware or clean safe wallet.`,
  },
  {
    id: 'faq-3',
    category: 'rescue',
    question: 'How do I claim an airdrop from a compromised wallet?',
    answer:
      'In the Rescue tab, select "Claim & Transfer". Enter your compromised wallet private key (stays in your browser), your safe receiver address, the airdrop contract address, and the claim hex calldata copied from your wallet confirmation screen. The sponsor wallet pays gas while the claim and transfer execute atomically.',
  },
  {
    id: 'faq-4',
    category: 'rescue',
    question: 'What is the EIP-7702 delegation contract address?',
    answer: `${BRAND_NAME} defaults to delegation contract ${DELEGATION_CONTRACT_ADDRESS}. You can inspect its on-chain bytecode on any EVM network from the Advanced page before signing any EIP-7702 authorization.`,
  },
  {
    id: 'faq-5',
    category: 'basics',
    question: 'What is a sweeper bot and how does Autosweeper bypass it?',
    answer:
      'A sweeper bot monitors a leaked address and automatically broadcasts high-priority transfers to steal any native gas or ERC-20 tokens that arrive. Because Autosweeper never funds the hacked wallet and combines claiming and transferring into one EIP-7702 transaction funded by a sponsor wallet, the bot has no block window to intervene.',
  },
  {
    id: 'faq-6',
    category: 'rescue',
    question: 'Can I rescue tokens after a seed phrase leak or phishing approval?',
    answer:
      'Yes, for any tokens, NFTs, or unclaimed airdrops that are still sitting in the wallet or claimable by that address. Assets that the attacker has already transferred out cannot be recovered by any tool.',
  },
  {
    id: 'faq-7',
    category: 'basics',
    question: 'Which EVM networks are supported?',
    answer:
      'Ethereum, Base, Arbitrum, BSC, Optimism, Polygon, Monad, Plume, MegaETH, Sei, Ink, Unichain, Berachain, Plasma, and Somnia — plus any other EIP-7702-enabled EVM network through the Custom Chain RPC option.',
  },
  {
    id: 'faq-8',
    category: 'rescue',
    question: 'Can I rescue ERC-721 and ERC-1155 NFTs?',
    answer:
      'Yes. Use the "Rescue NFTs" operation to transfer ERC-721 or ERC-1155 assets directly from the compromised wallet to your safe address. NFT rescues carry zero protocol fee; you only pay standard network gas from your sponsor wallet.',
  },
  {
    id: 'faq-9',
    category: 'rescue',
    question: 'How do I unstake tokens locked in a compromised wallet?',
    answer:
      'Select "Contract Interaction" in the Rescue tab. Paste the staking contract address and the unstake/exit calldata hex. Your sponsor wallet covers the gas without depositing native tokens into the hacked address. After cooldown ends, use "Claim & Transfer" or "Transfer Tokens".',
  },
  {
    id: 'faq-10',
    category: 'rescue',
    question: 'How do I find the claim hex calldata safely?',
    answer:
      'Open the airdrop dApp in a read-only or preview-capable wallet (like Rabby or MetaMask) on the compromised address, click Claim without confirming, inspect the Transaction Data / Hex field in the popup, copy the 0x... string, and reject the prompt in your wallet before pasting it into Autosweeper.',
  },
  {
    id: 'faq-11',
    category: 'basics',
    question: 'What is EIP-7702 delegation?',
    answer:
      'EIP-7702 lets an Externally Owned Account (EOA) sign a cryptographic authorization temporarily pointing its code execution to a smart contract address (prefix 0xef0100). This allows an external sponsor wallet to execute atomic batches on behalf of the EOA in a single type 0x04 transaction.',
  },
  {
    id: 'faq-12',
    category: 'fees',
    question: 'Is there any upfront cost? How does the 20% fee work?',
    answer:
      'There is zero upfront service fee. For ERC-20 token and native coin rescues, a 20% service fee is deducted from what is recovered so 80% arrives directly in your safe wallet. NFT transfers have no service fee. You only fund your own sponsor wallet with enough native coin to pay standard gas.',
  },
  {
    id: 'faq-13',
    category: 'fees',
    question: 'What happens to leftover gas in my sponsor wallet?',
    answer:
      'Open the "/03 Withdraw" tab in the Dashboard at any time, choose the network, enter your personal wallet address, and sweep the full remaining native balance minus standard transfer gas.',
  },
  {
    id: 'faq-14',
    category: 'security',
    question: 'Are my private keys sent to any server?',
    answer:
      'No. All key generation, EIP-7702 authorization signing, and transaction encoding execute 100% client-side in your browser. Autosweeper makes direct JSON-RPC calls only to the blockchain RPC endpoint you select.',
  },
  {
    id: 'faq-15',
    category: 'security',
    question: 'Where is my sponsor wallet stored?',
    answer:
      'Your generated or imported sponsor wallet is stored strictly inside your browser’s localStorage. Always download a backup or export the private key before clearing browser data, and withdraw unused gas when finished.',
  },
  {
    id: 'faq-16',
    category: 'security',
    question: 'Should I verify the delegation contract before signing?',
    answer: `Always. Use the Advanced tab to inspect contract bytecode at ${DELEGATION_CONTRACT_ADDRESS} on your target network, and check whether your compromised wallet already has an active EIP-7702 delegation (for example, from an attacker) before broadcasting.`,
  },
];
