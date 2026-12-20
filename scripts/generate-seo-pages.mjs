import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://www.autosweeper.tech';
const BRAND = 'Autosweeper';
const X_HANDLE = '@Autosweeper_dev';
const X_URL = 'https://x.com/Autosweeper_dev';
const DELEGATION_CONTRACT = '0x5773303A580ebB18179AAE36dC36d29d4604469c';
const OG_IMAGE = `${SITE_URL}/og-image.png`;
const LOGO_PATH = '/assets/aistudio/autosweeper-eth-rescue-logo_a2338f50.png';
const LASTMOD = new Date().toISOString().slice(0, 10);

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

const GUIDES = [
  {
    slug: 'bypass-sweeper-bot',
    lang: 'en',
    eyebrow: 'EIP-7702 Guide',
    title: 'How to Bypass a Sweeper Bot Using EIP-7702',
    metaTitle: 'How to Bypass a Sweeper Bot With EIP-7702 | Autosweeper',
    metaDescription:
      'Bypass EVM sweeper bots without sending gas to your hacked wallet. Use a separate sponsor wallet and one atomic EIP-7702 transaction in your browser.',
    summary:
      'A sweeper bot drains any native gas you send to a compromised address within milliseconds. EIP-7702 sponsored batch execution removes that window completely by paying gas from a separate sponsor wallet and bundling claim + transfer into a single atomic transaction.',
    badge: 'Core Strategy',
    keywords: ['bypass sweeper bot', 'EIP-7702 wallet rescue', 'sponsor wallet gas', 'beat drainer bot'],
    steps: [
      {
        name: 'Stop sending gas to the compromised wallet',
        text: 'Any ETH, BNB, POL, or native coin deposited into a monitored address will be swept immediately. Never attempt to fund it manually to pay for transfers.',
      },
      {
        name: 'Generate a clean sponsor wallet locally',
        text: 'Open the Autosweeper Dashboard and generate a fresh EVM sponsor wallet directly in your browser. Fund only this sponsor wallet with a small amount of native gas.',
      },
      {
        name: 'Prepare your EIP-7702 rescue batch',
        text: `Select Claim & Transfer, Transfer Tokens, Rescue NFTs, or Contract Interaction. Paste your compromised private key locally (it never leaves your browser) and specify your safe recipient wallet. Autosweeper delegates execution to ${DELEGATION_CONTRACT}.`,
      },
      {
        name: 'Execute atomically in one transaction',
        text: 'The sponsor wallet submits a single EIP-7702 (type 0x04) transaction. Claiming and transferring finish in the same block before the sweeper bot can react.',
      },
      {
        name: 'Reclaim unused gas from the sponsor wallet',
        text: 'Open the Withdraw tab after confirmation, select the network, click Max, and move any leftover native balance back to your personal safe wallet.',
      },
    ],
    tipsTitle: 'Why manual rescues fail against sweeper bots',
    tips: [
      'A separate gas-funding transaction broadcasts your intent to the public mempool before you can submit your token transfer.',
      'Automated bots run high-priority gas bidding scripts that execute faster than manual wallet popups.',
      'Splitting airdrop claim and token transfer into two transactions gives the attacker a block window to steal the newly claimed balance.',
    ],
    faqs: [
      {
        q: 'Does Autosweeper ever send my private key to a server?',
        a: 'No. Key generation, EIP-7702 authorization signing, and transaction encoding all run 100% client-side in your browser using viem.',
      },
      {
        q: 'What is the fee for bypassing a sweeper bot?',
        a: 'There is no upfront fee. NFT rescues carry a 0% protocol fee (you only pay standard gas). ERC-20 token and native coin rescues charge 20% of recovered value so you keep 80%.',
      },
      {
        q: 'Can I inspect the EIP-7702 delegation contract first?',
        a: `Yes. Always verify bytecode for ${DELEGATION_CONTRACT} on your chosen chain via the Advanced inspector or block explorer before signing an authorization.`,
      },
    ],
  },
  {
    slug: 'claim-airdrop-hacked-wallet',
    lang: 'en',
    eyebrow: 'Airdrop Rescue',
    title: 'Claim Airdrops From a Hacked or Compromised EVM Wallet',
    metaTitle: 'Claim Airdrops From a Hacked EVM Wallet | Autosweeper',
    metaDescription:
      'Claim pending airdrops from a compromised EVM wallet safely. Bundle claim calldata and token transfer in one atomic EIP-7702 transaction paid by a sponsor.',
    summary:
      'Being compromised before a major airdrop claim does not automatically mean losing the allocation. By extracting raw claim calldata safely and executing an atomic Claim & Transfer through a sponsor wallet, tokens go straight to your safe address.',
    badge: 'High Demand',
    keywords: ['claim airdrop hacked wallet', 'claim airdrop compromised wallet', 'extract claim calldata'],
    steps: [
      {
        name: 'Preview the claim without funding the wallet',
        text: 'Connect the compromised address to the official airdrop claiming dApp in a read-only or preview-capable wallet (Rabby or MetaMask).',
      },
      {
        name: 'Copy the raw hex calldata and target contract',
        text: 'Click Claim to open the wallet confirmation popup, switch to the Raw Data / Hex tab, copy the full 0x... calldata and target contract address, then click Reject.',
      },
      {
        name: 'Fund a separate sponsor wallet',
        text: 'Create a fresh sponsor wallet in the Autosweeper Dashboard and deposit just enough native gas for the target chain. Never send gas to the hacked address.',
      },
      {
        name: 'Run Claim & Transfer atomically',
        text: 'Paste the compromised key locally, your safe destination address, the claim contract address, and the hex calldata. Broadcast once so claiming and routing 80% to safety occur together.',
      },
    ],
    tipsTitle: 'Safety checklist before claiming',
    tips: [
      'Double-check the claiming dApp URL so you are copying legitimate calldata, not a phishing approval.',
      'Confirm the target chain supports EIP-7702 and check whether your compromised wallet already has an attacker delegation.',
      'If the claim window opens at a specific timestamp, prepare the sponsor wallet ahead of time and double-check gas balance.',
    ],
    faqs: [
      {
        q: 'Can the sweeper bot intercept tokens claimed with Autosweeper?',
        a: 'No, because the claim call and the transfer to your safe wallet execute inside the same atomic EIP-7702 transaction.',
      },
      {
        q: 'Which chains are supported for airdrop rescues?',
        a: 'Ethereum, Base, Arbitrum, BSC, Optimism, Polygon, Monad, Plume, MegaETH, Sei, Ink, Unichain, Berachain, Plasma, Somnia, plus custom EIP-7702 RPCs.',
      },
      {
        q: 'How do I recover leftover gas afterward?',
        a: 'Switch to the Withdraw tab in the Dashboard, pick the chain, press Max, and sweep remaining native coins back to your personal wallet.',
      },
    ],
  },
  {
    slug: 'rescue-nft',
    lang: 'en',
    eyebrow: 'NFT Recovery',
    title: 'Rescue ERC-721 & ERC-1155 NFTs From a Hacked Wallet (0% Fee)',
    metaTitle: 'Rescue NFTs From a Hacked Wallet (0% Fee) | Autosweeper',
    metaDescription:
      'Rescue ERC-721 and ERC-1155 NFTs from a compromised EVM wallet with zero protocol fee. Sponsor gas separately and move collectibles straight to cold storage.',
    summary:
      'Many sweeper bots focus exclusively on native gas and fungible ERC-20 tokens, leaving valuable ERC-721 and ERC-1155 NFTs trapped because you cannot send gas to transfer them out. Autosweeper pays gas from a sponsor wallet with 0% protocol fee on NFTs.',
    badge: '0% Protocol Fee',
    keywords: ['rescue NFT compromised wallet', 'save ERC-721 hacked wallet', 'ERC-1155 wallet rescue'],
    steps: [
      {
        name: 'Verify your NFTs are still in the compromised wallet',
        text: 'Check the collection contract address and token ID(s) on the chain’s block explorer before starting.',
      },
      {
        name: 'Generate and fund a sponsor wallet',
        text: 'Create a fresh sponsor wallet in the Dashboard and add a small amount of native gas on the network where your NFTs live (ETH, BNB, POL, etc.).',
      },
      {
        name: 'Select Rescue NFTs in the Dashboard',
        text: 'Choose ERC-721 or ERC-1155, paste the compromised private key locally, enter your clean hardware or cold storage wallet address, contract address, and token ID (plus amount for ERC-1155).',
      },
      {
        name: 'Broadcast the sponsored transfer',
        text: 'Execute the transaction funded strictly by the sponsor wallet. Your NFT moves directly to your safe address with zero protocol fee.',
      },
    ],
    tipsTitle: 'Why NFT rescues are time-sensitive',
    tips: [
      'A compromised wallet with visible floor-price NFTs can still be drained manually by the attacker at any time.',
      'Always use a fresh hardware wallet or newly created address as the safe recipient — never reuse a wallet sharing the same seed phrase.',
      'After all NFTs are safe, immediately withdraw any leftover gas from your sponsor wallet.',
    ],
    faqs: [
      {
        q: 'Is there really no protocol fee for rescuing NFTs?',
        a: 'Yes. Autosweeper charges 0% protocol fee for ERC-721 and ERC-1155 rescues. You only pay normal blockchain gas from your own sponsor wallet.',
      },
      {
        q: 'Does it work on Ethereum L2s like Base and Arbitrum?',
        a: 'Yes. Sponsored NFT rescues work across all 15 built-in EVM networks plus any custom EIP-7702 RPC endpoint.',
      },
      {
        q: 'What if the wallet already had an NFT transferred out?',
        a: 'Only NFTs currently owned by the compromised address can be rescued. Assets already moved to an attacker address cannot be reversed on-chain.',
      },
    ],
  },
  {
    slug: 'unstake-hacked-wallet',
    lang: 'en',
    eyebrow: 'Staking Recovery',
    title: 'Unstake & Recover Locked Tokens From a Compromised Wallet',
    metaTitle: 'Unstake Tokens From a Compromised EVM Wallet | Autosweeper',
    metaDescription:
      'Initiate unstaking and withdraw cooldown tokens from a hacked EVM wallet without funding it with gas. Execute sponsored EIP-7702 contract calls locally.',
    summary:
      'When a key leaks while tokens are staked or locked in a vesting/cooldown contract, attackers often miss them because they are not liquid yet. Use Autosweeper Contract Interaction to trigger unstake calls without sending gas to the compromised address.',
    badge: 'Staking & Vesting',
    keywords: ['unstake hacked wallet', 'recover staked tokens compromised wallet', 'sponsored contract call'],
    steps: [
      {
        name: 'Copy the unstake or exit calldata',
        text: 'Open the staking protocol with the compromised wallet in preview mode, initiate Unstake / Exit, copy the target contract and raw 0x... hex calldata from the popup, then reject the popup.',
      },
      {
        name: 'Fund a separate sponsor wallet',
        text: 'Send a small amount of native gas to your local Autosweeper sponsor wallet so the hacked address never receives gas.',
      },
      {
        name: 'Run Contract Interaction via EIP-7702',
        text: 'Select Contract Interaction in the Rescue tab, paste the staking contract and unstake calldata, and execute from the sponsor wallet.',
      },
      {
        name: 'Claim and sweep after cooldown ends',
        text: 'Once the unbonding period completes, return to Claim & Transfer (or Transfer Tokens) to atomically withdraw the unlocked tokens directly to your safe wallet.',
      },
    ],
    tipsTitle: 'Pro tips for staked positions',
    tips: [
      'Check if the staking protocol allows withdrawing directly to a custom receiver address — if not, atomic Claim & Transfer prevents the sweeper bot from taking tokens when they unlock.',
      'Use the Advanced tab to verify EIP-7702 delegation status on the wallet right before the cooldown expires.',
      'Do not share your cooldown unlock timestamp publicly so attackers are not alerted.',
    ],
    faqs: [
      {
        q: 'Can I call custom smart contracts on any EVM chain?',
        a: 'Yes. Contract Interaction supports arbitrary hex calldata across all 15 built-in networks plus custom EIP-7702 RPCs.',
      },
      {
        q: 'Are keys stored anywhere during the cooldown wait?',
        a: 'Your sponsor wallet stays strictly inside browser localStorage. Back up the JSON export before clearing browser data.',
      },
    ],
  },
  {
    slug: 'cuu-vi-bi-hack',
    lang: 'vi',
    eyebrow: 'Hướng dẫn Tiếng Việt',
    title: 'Cách Cứu Airdrop, Token & NFT Từ Ví EVM Bị Hack (EIP-7702)',
    metaTitle: 'Cách Cứu Airdrop & Token Từ Ví Bị Hack | Autosweeper',
    metaDescription:
      'Hướng dẫn vượt sweeper bot, claim airdrop và cứu NFT từ ví EVM bị lộ private key bằng giao dịch atomic EIP-7702 trả gas từ ví sponsor riêng.',
    summary:
      'Khi ví EVM bị lộ private key hoặc dính sweeper bot, mọi đồng gas bạn nạp vào ví đó đều bị rút sạch ngay lập tức. Autosweeper dùng ví sponsor riêng để trả phí gas và gộp thao tác claim + chuyển token trong 1 giao dịch atomic EIP-7702 ngay trên trình duyệt.',
    badge: 'Tiếng Việt',
    keywords: ['cứu airdrop ví bị hack', 'vượt sweeper bot', 'cứu NFT ví bị lộ key', 'EIP-7702 tiếng Việt'],
    steps: [
      {
        name: 'Ngừng nạp gas vào ví bị hack ngay lập tức',
        text: 'Không gửi thêm ETH, BNB, POL hay bất kỳ token nào vào địa chỉ bị lộ vì sweeper bot sẽ tự động chuyển đi trong vài giây.',
      },
      {
        name: 'Tạo ví sponsor mới trên trình duyệt',
        text: 'Mở Dashboard Autosweeper để tạo ví sponsor cục bộ và chỉ nạp một lượng gas nhỏ vào ví sponsor này. Nên tải file JSON backup để rút gas dư sau khi xong.',
      },
      {
        name: 'Chọn chế độ cứu hộ phù hợp',
        text: 'Chọn Claim & Transfer (cứu airdrop), Transfer Tokens (chuyển ERC-20 còn lại), Rescue NFTs (miễn phí giao thức 0%) hoặc Contract Interaction (unstake/rút thưởng).',
      },
      {
        name: 'Ký và gửi giao dịch atomic EIP-7702',
        text: 'Private key ví bị hack chỉ xử lý cục bộ trong trình duyệt, không gửi về server. Ví sponsor trả gas để claim và chuyển tài sản thẳng về ví an toàn trong cùng 1 block.',
      },
      {
        name: 'Rút lại gas còn thừa',
        text: 'Chuyển sang tab Withdraw, chọn mạng, bấm Max và rút toàn bộ gas còn lại trên ví sponsor về ví cá nhân của bạn.',
      },
    ],
    tipsTitle: 'Phí sử dụng & bảo mật minh bạch',
    tips: [
      'Không thu phí trả trước: cứu NFT miễn phí giao thức (0%), cứu token/coin thu 20% lượng cứu thành công (bạn nhận 80%).',
      `Kiểm tra bytecode contract ủy quyền EIP-7702 (${DELEGATION_CONTRACT}) ngay tại mục Advanced trước khi ký.`,
      'Hỗ trợ sẵn 15 mạng EVM: Ethereum, Base, Arbitrum, BSC, Optimism, Polygon, Monad, Plume, MegaETH, Sei, Ink, Unichain, Berachain, Plasma, Somnia và custom RPC.',
    ],
    faqs: [
      {
        q: 'Private key có bị gửi về máy chủ không?',
        a: 'Không. Toàn bộ việc tạo ví, ký ủy quyền EIP-7702 và mã hóa giao dịch chạy 100% phía trình duyệt (client-side).',
      },
      {
        q: 'Cứu NFT từ ví bị lộ key có mất phí giao thức không?',
        a: 'Không, phí giao thức cho ERC-721 và ERC-1155 là 0%. Bạn chỉ cần trả phí gas mạng từ ví sponsor của mình.',
      },
    ],
  },
];

const CHAINS = [
  {
    slug: 'ethereum',
    name: 'Ethereum',
    shortName: 'ETH',
    chainId: 1,
    nativeSymbol: 'ETH',
    explorerUrl: 'https://etherscan.io',
    explorerName: 'Etherscan',
    accentColor: '#627EEA',
    metaTitle: 'Rescue Hacked Ethereum Wallet With EIP-7702 | Autosweeper',
    metaDescription:
      'Claim airdrops, unstake ERC-20 tokens, and rescue NFTs from compromised Ethereum mainnet wallets using atomic EIP-7702 transactions and a sponsor wallet.',
    intro:
      'Ethereum mainnet is the highest-value target for sweeper bots watching leaked keys. Autosweeper executes Pectra EIP-7702 atomic rescue batches on Ethereum (Chain ID 1) funded by a separate sponsor wallet so you never lose gas deposits to drainers.',
    highlights: [
      'Supports mainnet ERC-20 claims, pending unstakes, ERC-721 blue-chip NFTs, and ERC-1155 passes.',
      'Gas is paid strictly from your local sponsor wallet — zero ETH ever lands on the compromised address.',
      '0% protocol fee on Ethereum NFT rescues; 80/20 split only on recovered tokens.',
    ],
  },
  {
    slug: 'base',
    name: 'Base',
    shortName: 'BASE',
    chainId: 8453,
    nativeSymbol: 'ETH',
    explorerUrl: 'https://basescan.org',
    explorerName: 'Basescan',
    accentColor: '#0052FF',
    metaTitle: 'Rescue Compromised Base Wallet & Airdrops | Autosweeper',
    metaDescription:
      'Rescue Base ERC-20 tokens, airdrop claims, and NFTs from hacked wallets in one atomic EIP-7702 transaction. Low L2 gas paid by your separate sponsor wallet.',
    intro:
      'Fast block times and ultra-low L2 fees make Base a popular ecosystem for both active airdrop hunters and automated sweeper bots. Autosweeper lets you recover tokens and NFTs on Base (Chain ID 8453) atomically in a single sponsored transaction.',
    highlights: [
      'Ideal for claiming ecosystem airdrops and rescuing stranded Base ERC-20 balances.',
      'Only a few cents of ETH in your sponsor wallet are needed to cover L2 gas fees.',
      'Verify delegation status directly on Base via the Advanced RPC inspector before signing.',
    ],
  },
  {
    slug: 'arbitrum',
    name: 'Arbitrum',
    shortName: 'ARB',
    chainId: 42161,
    nativeSymbol: 'ETH',
    explorerUrl: 'https://arbiscan.io',
    explorerName: 'Arbiscan',
    accentColor: '#28A0F0',
    metaTitle: 'Rescue Hacked Arbitrum Wallet & Tokens | Autosweeper',
    metaDescription:
      'Bypass sweeper bots on Arbitrum One (Chain ID 42161). Claim airdrops, unstake tokens, and save NFTs atomically with EIP-7702 sponsor wallets.',
    intro:
      'Compromised Arbitrum addresses frequently still hold reward claims, LP positions, or NFTs. Autosweeper bundles your Arbitrum One (Chain ID 42161) claim and transfer into one EIP-7702 batch so bots monitoring your address have no window to intervene.',
    highlights: [
      'Fast, low-cost atomic rescue execution on Arbitrum One mainnet.',
      'Supports ERC-20 transfers, custom staking exits, ERC-721 and ERC-1155 rescues.',
      'Sweep unused Arbitrum ETH back from your sponsor wallet instantly using the Withdraw tab.',
    ],
  },
  {
    slug: 'monad',
    name: 'Monad',
    shortName: 'MON',
    chainId: 143,
    nativeSymbol: 'MON',
    explorerUrl: 'https://monadexplorer.com',
    explorerName: 'Monad Explorer',
    accentColor: '#836EF9',
    metaTitle: 'Rescue Hacked Monad Wallet & Airdrop Claims | Autosweeper',
    metaDescription:
      'Claim Monad airdrops and rescue MON tokens or NFTs from compromised wallets using EIP-7702 sponsored transactions. Private keys stay in your browser.',
    intro:
      'On high-throughput EVM chains like Monad (Chain ID 143), sweeper bots react in sub-second intervals. Sending MON gas directly to a compromised wallet is a guaranteed loss — Autosweeper sponsors gas externally and rescues assets atomically.',
    highlights: [
      'Built-in Monad mainnet configuration (Chain ID 143) with native MON gas handling.',
      'Bundle Monad airdrop claim calldata and safe transfer in one transaction.',
      'Custom RPC support available if you prefer your own low-latency Monad endpoint.',
    ],
  },
  {
    slug: 'berachain',
    name: 'Berachain',
    shortName: 'BERA',
    chainId: 80094,
    nativeSymbol: 'BERA',
    explorerUrl: 'https://berascan.com',
    explorerName: 'Berascan',
    accentColor: '#814625',
    metaTitle: 'Rescue Hacked Berachain Wallet & BERA Tokens | Autosweeper',
    metaDescription:
      'Recover BERA rewards, ecosystem airdrops, and NFTs from compromised Berachain wallets via EIP-7702 atomic batch execution paid by a sponsor wallet.',
    intro:
      'DeFi rewards, staking yields, and NFT collections on Berachain (Chain ID 80094) are often still recoverable after a key compromise. Autosweeper lets you trigger unstaking or claim calls using a clean sponsor wallet funded with BERA gas.',
    highlights: [
      'Supports Berachain Proof-of-Liquidity reward claims and ERC-20 token sweeps.',
      'Zero protocol fee on rescuing Berachain NFT collections (ERC-721 / ERC-1155).',
      'Inspect delegation bytecode directly against Berascan and the Advanced inspector.',
    ],
  },
  {
    slug: 'megaeth',
    name: 'MegaETH',
    shortName: 'MEGA',
    chainId: 4326,
    nativeSymbol: 'ETH',
    explorerUrl: 'https://megaexplorer.xyz',
    explorerName: 'MegaExplorer',
    accentColor: '#19C3B8',
    metaTitle: 'Rescue Hacked MegaETH Wallet With EIP-7702 | Autosweeper',
    metaDescription:
      'Bypass ultra-fast sweeper bots on MegaETH (Chain ID 4326). Rescue airdrop claims, tokens, and NFTs atomically in one sponsored EIP-7702 transaction.',
    intro:
      'Real-time block confirmation on MegaETH (Chain ID 4326) makes manual rescues against sweeper bots impossible. Autosweeper eliminates the race entirely with client-side EIP-7702 atomic batches sponsored by a separate wallet.',
    highlights: [
      'Preconfigured MegaETH mainnet RPC and explorer links built into the Dashboard.',
      'Never deposit ETH into a compromised MegaETH address — fund only the sponsor wallet.',
      '100% browser-based signing keeps private keys off external servers.',
    ],
  },
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderStyles() {
  return `
    :root {
      color-scheme: light dark;
      --navy-950: #06101b;
      --navy-900: #0b192c;
      --navy-800: #11253d;
      --navy-700: #1b3654;
      --teal-600: #007f77;
      --teal-500: #00a89d;
      --teal-400: #19c3b8;
      --lime-400: #a0dc47;
      --bg: #ffffff;
      --surface: #f4f7f7;
      --text: #0b192c;
      --muted: #475569;
      --border: #e2e8f0;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #06101b;
        --surface: #0b192c;
        --text: #eef4f5;
        --muted: #94a3b8;
        --border: #1b3654;
      }
    }
    * { box-sizing: border-box; }
    html { font-family: "DM Sans", system-ui, sans-serif; scroll-behavior: smooth; }
    body { margin: 0; background: var(--bg); color: var(--text); line-height: 1.65; }
    h1, h2, h3 { font-family: "Outfit", system-ui, sans-serif; line-height: 1.2; margin: 0; }
    code, .mono { font-family: "JetBrains Mono", ui-monospace, monospace; }
    a { color: var(--teal-600); text-decoration: none; }
    a:hover { text-decoration: underline; }
    @media (prefers-color-scheme: dark) { a { color: var(--teal-400); } }
    .container { max-width: 1080px; margin: 0 auto; padding: 0 20px; }
    header.site-header {
      border-bottom: 1px solid var(--border);
      background: var(--bg);
      position: sticky; top: 0; z-index: 10;
    }
    .header-inner {
      display: flex; align-items: center; justify-content: space-between;
      height: 64px; gap: 16px;
    }
    .brand { display: inline-flex; align-items: center; gap: 10px; font-family: "Outfit", sans-serif; font-weight: 700; font-size: 18px; color: var(--text); text-decoration: none; }
    .brand:hover { text-decoration: none; }
    .brand img { height: 28px; width: 28px; object-fit: cover; border-radius: 6px; }
    nav.top-nav { display: flex; align-items: center; gap: 18px; font-size: 14px; font-weight: 500; }
    nav.top-nav a { color: var(--muted); }
    nav.top-nav a:hover { color: var(--text); text-decoration: none; }
    .btn-primary {
      display: inline-flex; align-items: center; gap: 10px;
      background: var(--navy-900); color: #fff !important;
      padding: 10px 18px; border-radius: 6px; font-weight: 600; font-size: 14px;
      text-decoration: none !important; transition: opacity .15s;
    }
    .btn-primary:hover { opacity: .92; }
    .btn-accent {
      display: inline-flex; align-items: center; gap: 8px;
      background: var(--lime-400); color: var(--navy-950) !important;
      padding: 12px 22px; border-radius: 6px; font-weight: 700; font-size: 15px;
      text-decoration: none !important;
    }
    .btn-secondary {
      display: inline-flex; align-items: center; gap: 8px;
      border: 1px solid rgba(255,255,255,.25); color: #fff !important;
      padding: 12px 20px; border-radius: 6px; font-weight: 600; font-size: 15px;
      text-decoration: none !important;
    }
    .breadcrumbs { font-size: 13px; color: var(--muted); margin: 22px 0 14px; display: flex; flex-wrap: wrap; gap: 6px; }
    .hero {
      background: var(--navy-900); color: #fff; padding: 40px 36px;
      clip-path: polygon(0 0, calc(100% - 32px) 0, 100% 32px, 100% 100%, 0 100%);
      border: 1px solid var(--navy-700);
    }
    .eyebrow { color: var(--teal-400); font-family: "JetBrains Mono", monospace; font-size: 12px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; }
    .hero h1 { font-size: clamp(28px, 4.4vw, 44px); font-weight: 800; margin-top: 10px; max-width: 820px; }
    .hero p { color: #cbd5e1; font-size: 16px; max-width: 720px; margin: 16px 0 24px; }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
    .badge {
      display: inline-block; background: rgba(160,220,71,.15); color: var(--lime-400);
      border: 1px solid rgba(160,220,71,.35); padding: 3px 10px; border-radius: 999px;
      font-size: 12px; font-weight: 600; margin-left: 10px; vertical-align: middle;
    }
    section { margin: 44px 0; }
    section h2 { font-size: 26px; font-weight: 700; margin-bottom: 16px; }
    .steps { display: grid; gap: 14px; counter-reset: step; padding: 0; list-style: none; }
    .step-card {
      border: 1px solid var(--border); background: var(--surface);
      border-radius: 8px; padding: 18px 20px; display: flex; gap: 16px; align-items: flex-start;
    }
    .step-num {
      flex-shrink: 0; width: 32px; height: 32px; border-radius: 6px;
      background: var(--navy-900); color: var(--lime-400);
      display: inline-flex; align-items: center; justify-content: center;
      font-family: "JetBrains Mono", monospace; font-weight: 700; font-size: 13px;
    }
    .step-card h3 { font-size: 17px; font-weight: 700; margin-bottom: 6px; }
    .step-card p { margin: 0; color: var(--muted); font-size: 15px; }
    .card-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
    .link-card {
      display: block; border: 1px solid var(--border); background: var(--surface);
      border-radius: 8px; padding: 20px; color: var(--text) !important; text-decoration: none !important;
      transition: border-color .15s, transform .15s;
    }
    .link-card:hover { border-color: var(--teal-500); transform: translateY(-2px); text-decoration: none !important; }
    .link-card h3 { font-size: 18px; margin: 8px 0; }
    .link-card p { font-size: 14px; color: var(--muted); margin: 0; }
    .info-box {
      border: 1px solid var(--border); background: var(--surface);
      border-radius: 8px; padding: 22px 24px;
    }
    .info-box ul { margin: 12px 0 0; padding-left: 20px; color: var(--muted); }
    .info-box li { margin: 8px 0; }
    .meta-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 14px; }
    .meta-table th, .meta-table td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--border); }
    .meta-table th { color: var(--muted); font-weight: 600; width: 32%; }
    .contract-code {
      display: inline-block; background: var(--navy-900); color: var(--teal-400);
      padding: 4px 10px; border-radius: 6px; font-size: 13px; word-break: break-all;
    }
    .faq-item { border-top: 1px solid var(--border); padding: 18px 0; }
    .faq-item:last-child { border-bottom: 1px solid var(--border); }
    .faq-item h3 { font-size: 17px; font-weight: 700; margin-bottom: 8px; }
    .faq-item p { margin: 0; color: var(--muted); font-size: 15px; }
    .cta-banner {
      background: var(--navy-900); color: #fff; border-radius: 10px;
      padding: 32px; display: flex; flex-wrap: wrap; align-items: center;
      justify-content: space-between; gap: 20px; margin: 48px 0;
    }
    .cta-banner p { margin: 8px 0 0; color: #cbd5e1; max-width: 560px; font-size: 15px; }
    footer.site-footer {
      border-top: 1px solid var(--border); background: var(--surface);
      padding: 28px 0; margin-top: 56px; font-size: 13px; color: var(--muted);
    }
    .footer-inner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
    .footer-links { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; }
    .x-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 34px; height: 34px; border: 1px solid var(--border); border-radius: 6px;
      color: var(--text) !important;
    }
    .x-btn:hover { border-color: var(--teal-500); color: var(--teal-500) !important; }
    @media (max-width: 640px) {
      .hero { padding: 28px 20px; }
      nav.top-nav a.hide-sm { display: none; }
    }
  `;
}

function renderLayout({
  lang = 'en',
  canonicalPath,
  metaTitle,
  metaDescription,
  ogType = 'article',
  jsonLd = [],
  breadcrumbs = [],
  bodyHtml,
}) {
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const jsonLdScripts = jsonLd
    .map(
      (obj) =>
        `    <script type="application/ld+json">\n${JSON.stringify(obj, null, 2)
          .split('\n')
          .map((l) => '      ' + l)
          .join('\n')}\n    </script>`
    )
    .join('\n');

  const breadcrumbNav =
    breadcrumbs.length > 0
      ? `<nav aria-label="Breadcrumb" class="breadcrumbs">${breadcrumbs
          .map((b, i) =>
            i === breadcrumbs.length - 1
              ? `<span>${escapeHtml(b.name)}</span>`
              : `<a href="${escapeHtml(b.path)}">${escapeHtml(b.name)}</a><span>/</span>`
          )
          .join('')}</nav>`
      : '';

  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(metaTitle)}</title>
    <meta name="description" content="${escapeHtml(metaDescription)}" />
    <meta name="robots" content="index, follow" />
    <meta name="theme-color" content="#0b192c" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <link rel="icon" type="image/png" href="${LOGO_PATH}" />
    <link rel="apple-touch-icon" href="${LOGO_PATH}" />

    <meta property="og:site_name" content="${BRAND}" />
    <meta property="og:type" content="${ogType}" />
    <meta property="og:title" content="${escapeHtml(metaTitle)}" />
    <meta property="og:description" content="${escapeHtml(metaDescription)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(metaTitle)}" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="${X_HANDLE}" />
    <meta name="twitter:creator" content="${X_HANDLE}" />
    <meta name="twitter:title" content="${escapeHtml(metaTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(metaDescription)}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />

${jsonLdScripts}

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@600;700;800&display=swap" rel="stylesheet" />
    <style>${renderStyles()}</style>
  </head>
  <body>
    <header class="site-header">
      <div class="container header-inner">
        <a href="/" class="brand">
          <img src="${LOGO_PATH}" alt="${BRAND} logo" />
          <span>${BRAND}</span>
        </a>
        <nav class="top-nav" aria-label="Main navigation">
          <a href="/guides/" class="hide-sm">Guides</a>
          <a href="/chains/" class="hide-sm">Chains</a>
          <a href="/#/docs" class="hide-sm">Docs</a>
          <a href="/#/dashboard" class="btn-primary">Open Dashboard</a>
        </nav>
      </div>
    </header>

    <main class="container">
      ${breadcrumbNav}
      ${bodyHtml}
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="footer-links">
          <a href="/">Home</a>
          <a href="/guides/">Guides</a>
          <a href="/chains/">Chains</a>
          <a href="/#/docs">Docs</a>
          <a href="/#/refer">Refer</a>
          <a href="/#/privacy">Privacy</a>
          <a href="/#/terms">Terms</a>
        </div>
        <div class="footer-links">
          <span>© ${new Date().getFullYear()} ${BRAND}. Client-side EVM recovery via EIP-7702.</span>
          <a href="${X_URL}" target="_blank" rel="noopener noreferrer" class="x-btn" aria-label="Follow ${BRAND} on X (${X_HANDLE})" title="X (${X_HANDLE})">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  </body>
</html>
`;
}

function writePage(relPath, html) {
  const fullPath = path.join(PUBLIC_DIR, relPath, 'index.html');
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, 'utf8');
}

function makeBreadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

function makeFaqLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };
}

const sitemapUrls = [
  { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'weekly' },
  { loc: `${SITE_URL}/guides/`, priority: '0.9', changefreq: 'weekly' },
  { loc: `${SITE_URL}/chains/`, priority: '0.9', changefreq: 'weekly' },
];

// 1. Guides hub page
{
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides/' },
  ];
  const html = renderLayout({
    canonicalPath: '/guides/',
    metaTitle: 'EVM Wallet Rescue Guides & EIP-7702 Tutorials | Autosweeper',
    metaDescription:
      'Step-by-step guides to bypass sweeper bots, claim airdrops, unstake locked tokens, and rescue NFTs from compromised EVM wallets with EIP-7702.',
    ogType: 'website',
    breadcrumbs,
    jsonLd: [
      makeBreadcrumbLd(breadcrumbs),
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Autosweeper Rescue Guides',
        url: `${SITE_URL}/guides/`,
        description:
          'Technical guides for rescuing tokens, airdrops, staked assets, and NFTs from compromised EVM wallets.',
      },
    ],
    bodyHtml: `
      <div class="hero">
        <div class="eyebrow">/Guides</div>
        <h1>EVM Wallet Rescue Guides</h1>
        <p>Practical step-by-step instructions for bypassing sweeper bots, claiming airdrops, unstaking tokens, and rescuing NFTs using sponsored EIP-7702 atomic transactions.</p>
        <div class="hero-actions">
          <a href="/#/dashboard" class="btn-accent">Start a Rescue →</a>
          <a href="/chains/" class="btn-secondary">Supported Chains</a>
        </div>
      </div>

      <section>
        <h2>All Rescue Tutorials</h2>
        <div class="card-grid">
          ${GUIDES.map(
            (g) => `
            <a href="/guides/${g.slug}/" class="link-card">
              <div class="eyebrow">${escapeHtml(g.eyebrow)}</div>
              <h3>${escapeHtml(g.title)}</h3>
              <p>${escapeHtml(g.metaDescription)}</p>
            </a>`
          ).join('')}
        </div>
      </section>

      <section>
        <h2>Popular EVM Networks</h2>
        <div class="card-grid">
          ${CHAINS.map(
            (c) => `
            <a href="/chains/${c.slug}/" class="link-card">
              <div class="eyebrow">Chain ID ${c.chainId} · ${c.nativeSymbol}</div>
              <h3>Rescue ${escapeHtml(c.name)} Wallet</h3>
              <p>${escapeHtml(c.metaDescription)}</p>
            </a>`
          ).join('')}
        </div>
      </section>
    `,
  });
  writePage('guides', html);
}

// 2. Individual guide pages
for (const g of GUIDES) {
  const canonicalPath = `/guides/${g.slug}/`;
  sitemapUrls.push({ loc: `${SITE_URL}${canonicalPath}`, priority: '0.8', changefreq: 'monthly' });
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides/' },
    { name: g.title, path: canonicalPath },
  ];
  const relatedGuides = GUIDES.filter((other) => other.slug !== g.slug).slice(0, 3);
  const html = renderLayout({
    lang: g.lang,
    canonicalPath,
    metaTitle: g.metaTitle,
    metaDescription: g.metaDescription,
    breadcrumbs,
    jsonLd: [
      makeBreadcrumbLd(breadcrumbs),
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: g.title,
        description: g.metaDescription,
        image: OG_IMAGE,
        step: g.steps.map((s, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: s.name,
          text: s.text,
        })),
      },
      makeFaqLd(g.faqs),
    ],
    bodyHtml: `
      <div class="hero">
        <div class="eyebrow">${escapeHtml(g.eyebrow)}<span class="badge">${escapeHtml(g.badge)}</span></div>
        <h1>${escapeHtml(g.title)}</h1>
        <p>${escapeHtml(g.summary)}</p>
        <div class="hero-actions">
          <a href="/#/dashboard?tab=rescue" class="btn-accent">Open Rescue Dashboard →</a>
          <a href="/#/advanced" class="btn-secondary">Inspect EIP-7702 Contract</a>
        </div>
      </div>

      <section>
        <h2>${g.lang === 'vi' ? 'Các bước thực hiện' : 'Step-by-step Rescue Process'}</h2>
        <ol class="steps">
          ${g.steps
            .map(
              (s, idx) => `
            <li class="step-card">
              <span class="step-num">0${idx + 1}</span>
              <div>
                <h3>${escapeHtml(s.name)}</h3>
                <p>${escapeHtml(s.text)}</p>
              </div>
            </li>`
            )
            .join('')}
        </ol>
      </section>

      <section class="info-box">
        <h2>${escapeHtml(g.tipsTitle)}</h2>
        <ul>
          ${g.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
        </ul>
      </section>

      <section class="info-box">
        <h2>${g.lang === 'vi' ? 'Contract ủy quyền EIP-7702 mặc định' : 'Default EIP-7702 Delegation Contract'}</h2>
        <p style="margin:8px 0 12px;color:var(--muted);font-size:14px;">
          ${
            g.lang === 'vi'
              ? 'Luôn tự kiểm tra mã nguồn và bytecode trên trình duyệt khối trước khi ký bất kỳ ủy quyền EIP-7702 nào.'
              : 'Always verify bytecode on the target network explorer before signing an authorization.'
          }
        </p>
        <code class="contract-code">${DELEGATION_CONTRACT}</code>
      </section>

      <section>
        <h2>${g.lang === 'vi' ? 'Câu hỏi thường gặp' : 'Frequently Asked Questions'}</h2>
        ${g.faqs
          .map(
            (f) => `
          <div class="faq-item">
            <h3>${escapeHtml(f.q)}</h3>
            <p>${escapeHtml(f.a)}</p>
          </div>`
          )
          .join('')}
      </section>

      <div class="cta-banner">
        <div>
          <h2>${g.lang === 'vi' ? 'Sẵn sàng cứu tài sản còn lại?' : 'Ready to rescue what is left?'}</h2>
          <p>${
            g.lang === 'vi'
              ? 'Không nạp thêm gas vào ví bị hack. Dùng ví sponsor riêng và ký hoàn toàn phía trình duyệt.'
              : 'Never send another cent of gas to a compromised wallet. Sponsor your rescue atomically inside your browser.'
          }</p>
        </div>
        <a href="/#/dashboard" class="btn-accent">${g.lang === 'vi' ? 'Bắt đầu ngay →' : 'Start a Rescue →'}</a>
      </div>

      <section>
        <h2>${g.lang === 'vi' ? 'Hướng dẫn liên quan' : 'Related Rescue Guides'}</h2>
        <div class="card-grid">
          ${relatedGuides
            .map(
              (r) => `
            <a href="/guides/${r.slug}/" class="link-card">
              <div class="eyebrow">${escapeHtml(r.eyebrow)}</div>
              <h3>${escapeHtml(r.title)}</h3>
              <p>${escapeHtml(r.metaDescription)}</p>
            </a>`
            )
            .join('')}
        </div>
      </section>
    `,
  });
  writePage(path.join('guides', g.slug), html);
}

// 3. Chains hub page
{
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Chains', path: '/chains/' },
  ];
  const html = renderLayout({
    canonicalPath: '/chains/',
    metaTitle: 'Supported EIP-7702 EVM Chains for Wallet Rescue | Autosweeper',
    metaDescription:
      'Rescue tokens, airdrops, and NFTs from hacked wallets across Ethereum, Base, Arbitrum, Monad, Berachain, MegaETH, and 9 more EIP-7702 EVM chains.',
    ogType: 'website',
    breadcrumbs,
    jsonLd: [
      makeBreadcrumbLd(breadcrumbs),
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Autosweeper Supported EVM Chains',
        url: `${SITE_URL}/chains/`,
        description:
          'Dedicated wallet rescue guides for major EIP-7702 enabled EVM networks.',
      },
    ],
    bodyHtml: `
      <div class="hero">
        <div class="eyebrow">/Supported Networks</div>
        <h1>Rescue Compromised Wallets Across 15+ EVM Chains</h1>
        <p>Autosweeper supports built-in mainnet configurations for Ethereum, Base, Arbitrum, BSC, Optimism, Polygon, Monad, Plume, MegaETH, Sei, Ink, Unichain, Berachain, Plasma, and Somnia — plus any custom EIP-7702 RPC.</p>
        <div class="hero-actions">
          <a href="/#/dashboard" class="btn-accent">Open Rescue Dashboard →</a>
          <a href="/#/advanced" class="btn-secondary">Check Custom RPC</a>
        </div>
      </div>

      <section>
        <h2>Chain-Specific Rescue Guides</h2>
        <div class="card-grid">
          ${CHAINS.map(
            (c) => `
            <a href="/chains/${c.slug}/" class="link-card">
              <div class="eyebrow">Chain ID ${c.chainId} · ${c.nativeSymbol}</div>
              <h3>${escapeHtml(c.name)} Wallet Rescue</h3>
              <p>${escapeHtml(c.metaDescription)}</p>
            </a>`
          ).join('')}
        </div>
      </section>
    `,
  });
  writePage('chains', html);
}

// 4. Individual chain pages
for (const c of CHAINS) {
  const canonicalPath = `/chains/${c.slug}/`;
  sitemapUrls.push({ loc: `${SITE_URL}${canonicalPath}`, priority: '0.8', changefreq: 'monthly' });
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Chains', path: '/chains/' },
    { name: c.name, path: canonicalPath },
  ];
  const faqs = [
    {
      q: `How do I bypass a sweeper bot on ${c.name}?`,
      a: `Generate a fresh sponsor wallet in Autosweeper, fund only the sponsor wallet with a small amount of ${c.nativeSymbol} on ${c.name} (Chain ID ${c.chainId}), and execute Claim & Transfer or Transfer Tokens in one atomic EIP-7702 transaction.`,
    },
    {
      q: `What is the fee for rescuing ${c.name} NFTs and tokens?`,
      a: `NFT rescues (ERC-721 and ERC-1155) have a 0% protocol fee — you only pay standard ${c.name} gas. ERC-20 token and native rescues carry a 20% fee on recovered value so you receive 80%.`,
    },
    {
      q: `Where can I verify ${c.name} rescue transactions?`,
      a: `Every broadcast transaction links directly to ${c.explorerName} (${c.explorerUrl}), and you can inspect delegation contract bytecode at ${DELEGATION_CONTRACT} before signing.`,
    },
  ];
  const otherChains = CHAINS.filter((x) => x.slug !== c.slug);

  const html = renderLayout({
    canonicalPath,
    metaTitle: c.metaTitle,
    metaDescription: c.metaDescription,
    breadcrumbs,
    jsonLd: [
      makeBreadcrumbLd(breadcrumbs),
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: `Autosweeper — ${c.name} Wallet Rescue`,
        url: `${SITE_URL}${canonicalPath}`,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'All',
        description: c.metaDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: `0% protocol fee for ${c.name} NFTs; 20% fee only on rescued tokens.`,
        },
      },
      makeFaqLd(faqs),
    ],
    bodyHtml: `
      <div class="hero">
        <div class="eyebrow">${escapeHtml(c.name)} · Chain ID ${c.chainId}<span class="badge">EIP-7702</span></div>
        <h1>Rescue Hacked ${escapeHtml(c.name)} Wallets Atomically</h1>
        <p>${escapeHtml(c.intro)}</p>
        <div class="hero-actions">
          <a href="/#/dashboard?tab=rescue" class="btn-accent">Rescue on ${escapeHtml(c.name)} →</a>
          <a href="${c.explorerUrl}/address/${DELEGATION_CONTRACT}" target="_blank" rel="noopener noreferrer" class="btn-secondary">Verify on ${escapeHtml(c.explorerName)}</a>
        </div>
      </div>

      <section class="info-box">
        <h2>${escapeHtml(c.name)} Network Configuration</h2>
        <table class="meta-table">
          <tr><th>Network Name</th><td>${escapeHtml(c.name)}</td></tr>
          <tr><th>Chain ID</th><td class="mono">${c.chainId}</td></tr>
          <tr><th>Gas Token</th><td>${escapeHtml(c.nativeSymbol)}</td></tr>
          <tr><th>Block Explorer</th><td><a href="${c.explorerUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.explorerName)}</a></td></tr>
          <tr><th>Delegation Contract</th><td><code class="contract-code">${DELEGATION_CONTRACT}</code></td></tr>
          <tr><th>Protocol Fee</th><td>0% for NFTs · 20% on rescued tokens (user receives 80%)</td></tr>
        </table>
      </section>

      <section class="info-box">
        <h2>Why Use Autosweeper on ${escapeHtml(c.name)}?</h2>
        <ul>
          ${c.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
        </ul>
      </section>

      <section>
        <h2>${escapeHtml(c.name)} Wallet Rescue FAQ</h2>
        ${faqs
          .map(
            (f) => `
          <div class="faq-item">
            <h3>${escapeHtml(f.q)}</h3>
            <p>${escapeHtml(f.a)}</p>
          </div>`
          )
          .join('')}
      </section>

      <section>
        <h2>Other Supported Networks</h2>
        <div class="card-grid">
          ${otherChains
            .map(
              (oc) => `
            <a href="/chains/${oc.slug}/" class="link-card">
              <div class="eyebrow">Chain ID ${oc.chainId} · ${oc.nativeSymbol}</div>
              <h3>${escapeHtml(oc.name)}</h3>
              <p>Rescue ${escapeHtml(oc.name)} airdrops, ERC-20 tokens, and NFTs atomically.</p>
            </a>`
            )
            .join('')}
        </div>
      </section>
    `,
  });
  writePage(path.join('chains', c.slug), html);
}

// 5. Write updated sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(`Generated ${sitemapUrls.length - 1} static SEO pages and updated public/sitemap.xml (${sitemapUrls.length} URLs).`);
