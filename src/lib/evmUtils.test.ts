import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidAddress,
  normalizePrivateKey,
  isValidHexData,
  normalizeHexData,
  parseEip7702Delegation,
  calculateRescueFeeSplit,
  calculateMaxWithdrawableWei,
  calculateGasMultiplierWei,
  formatTokenAmount,
  encodeErc20TransferCalldata,
  encodeErc721SafeTransferCalldata,
  encodeErc1155SafeTransferCalldata,
  formatCountdown,
  truncateAddress,
} from './evmUtils';
import {
  DELEGATION_CONTRACT_ADDRESS,
  EVM_CHAINS,
  SITE_DOMAINS,
  getActiveSiteDomain,
  getActiveSiteUrl,
  getExplorerTxUrl,
} from './chains';

test('delegation contract matches configured Autosweeper address', () => {
  assert.equal(DELEGATION_CONTRACT_ADDRESS, '0x5773303A580ebB18179AAE36dC36d29d4604469c');
  assert.equal(isValidAddress(DELEGATION_CONTRACT_ADDRESS), true);
  assert.equal(isValidAddress('0x123'), false);
  assert.equal(isValidAddress('Solana11111111111111111111111111111111'), false);
});

test('EVM chains exclude Solana completely', () => {
  assert.equal(EVM_CHAINS.length, 15);
  assert.equal(
    EVM_CHAINS.some((c) => c.name.toLowerCase().includes('solana') || c.id === 'solana'),
    false
  );
});

test('normalizePrivateKey handles 0x prefix and rejects invalid lengths', () => {
  const raw = 'a'.repeat(64);
  assert.equal(normalizePrivateKey(raw), `0x${raw}`);
  assert.equal(normalizePrivateKey(`0x${raw.toUpperCase()}`), `0x${raw}`);
  assert.equal(normalizePrivateKey('0x1234'), null);
  assert.equal(normalizePrivateKey('z'.repeat(64)), null);
});

test('hex calldata validation and normalization', () => {
  assert.equal(isValidHexData('0xa9059cbb'), true);
  assert.equal(isValidHexData('a9059cbb'), true);
  assert.equal(isValidHexData('0xabc'), false);
  assert.equal(normalizeHexData('A9059CBB'), '0xa9059cbb');
  assert.equal(normalizeHexData(''), null);
});

test('parseEip7702Delegation detects Autosweeper and external delegates', () => {
  const matching = `0xef0100${DELEGATION_CONTRACT_ADDRESS.slice(2).toLowerCase()}`;
  const resMatch = parseEip7702Delegation(matching);
  assert.equal(resMatch.isDelegated, true);
  assert.equal(resMatch.matchesAutosweeper, true);

  const other = `0xef0100${'1'.repeat(40)}`;
  const resOther = parseEip7702Delegation(other);
  assert.equal(resOther.isDelegated, true);
  assert.equal(resOther.matchesAutosweeper, false);

  const empty = parseEip7702Delegation('0x');
  assert.equal(empty.isDelegated, false);
  assert.equal(empty.delegateAddress, null);
});

test('rescue fee split computes 80/20 for tokens and 0% for NFTs', () => {
  const tokenSplit = calculateRescueFeeSplit(1000, 'token');
  assert.equal(tokenSplit.feeAmount, 200);
  assert.equal(tokenSplit.netUserAmount, 800);
  assert.equal(tokenSplit.feePercent, 20);

  const nftSplit = calculateRescueFeeSplit(3, 'nft');
  assert.equal(nftSplit.feeAmount, 0);
  assert.equal(nftSplit.netUserAmount, 3);
  assert.equal(nftSplit.feePercent, 0);
});

test('gas withdrawal math subtracts network fee accurately', () => {
  const balance = 10_000_000_000_000_000n; // 0.01 ETH
  const gasPrice = 10_000_000_000n; // 10 gwei
  const max = calculateMaxWithdrawableWei(balance, gasPrice, 21000n);
  assert.equal(max, balance - 210_000_000_000_000n);
  assert.equal(calculateMaxWithdrawableWei(1000n, gasPrice, 21000n), 0n);
  assert.equal(calculateGasMultiplierWei(100n, 1.25), 125n);
});

test('ERC-20, ERC-721, and ERC-1155 calldata builders produce valid selectors', () => {
  const addrA = '0x1111111111111111111111111111111111111111';
  const addrB = '0x2222222222222222222222222222222222222222';
  const erc20 = encodeErc20TransferCalldata(addrB, 1000n);
  assert.ok(erc20.startsWith('0xa9059cbb'));
  assert.equal(erc20.length, 2 + 8 + 64 * 2);

  const erc721 = encodeErc721SafeTransferCalldata(addrA, addrB, 42n);
  assert.ok(erc721.startsWith('0x42842e0e'));
  assert.equal(erc721.length, 2 + 8 + 64 * 3);

  const erc1155 = encodeErc1155SafeTransferCalldata(addrA, addrB, 7n, 3n);
  assert.ok(erc1155.startsWith('0xf242432a'));
  assert.equal(erc1155.length, 2 + 8 + 64 * 6);
});

test('formatting helpers behave cleanly', () => {
  assert.equal(formatTokenAmount(1500000n, 6, 4), '1.5');
  assert.equal(formatTokenAmount(0n, 18), '0');
  assert.equal(truncateAddress(DELEGATION_CONTRACT_ADDRESS), '0x5773…469c');
  assert.equal(formatCountdown(1000, 2000).isReady, true);
  assert.equal(formatCountdown(65_000, 0).label, '1m 5s');
  assert.equal(
    getExplorerTxUrl('https://etherscan.io/', '0xabc'),
    'https://etherscan.io/tx/0xabc'
  );
  assert.deepEqual(
    SITE_DOMAINS.map((d) => d.domain),
    ['www.autosweeper.tech', 'antidrain.tech']
  );
  assert.equal(getActiveSiteDomain(), 'www.autosweeper.tech');
  assert.equal(getActiveSiteUrl(), 'https://www.autosweeper.tech');
});
