import { useState } from 'react';
import { CheckCircle2, AlertTriangle, Loader2, ArrowUpRight } from 'lucide-react';
import { BRAND_NAME, DELEGATION_CONTRACT_ADDRESS, EVM_CHAINS } from '../lib/chains';
import { isValidAddress, isValidRpcUrl } from '../lib/evmUtils';
import {
  checkChainRpcSupport,
  inspectAddressBytecode,
  type RpcCheckResult,
} from '../lib/evmClient';
import { CopyButton } from '../components/CopyButton';
import { type AppRoute } from '../components/Navbar';

interface AdvancedPageProps {
  onNavigate: (route: AppRoute) => void;
  onSelectCustomRpc?: (rpcUrl: string, chainId?: number) => void;
}

export function AdvancedPage({ onNavigate, onSelectCustomRpc }: AdvancedPageProps) {
  const [rpcUrl, setRpcUrl] = useState(EVM_CHAINS[0].rpcUrl);
  const [rpcError, setRpcError] = useState('');
  const [checkingRpc, setCheckingRpc] = useState(false);
  const [rpcResult, setRpcResult] = useState<RpcCheckResult | null>(null);

  const [contractInput, setContractInput] = useState<string>(DELEGATION_CONTRACT_ADDRESS);
  const [checkingContract, setCheckingContract] = useState(false);
  const [contractError, setContractError] = useState('');
  const [contractStatus, setContractStatus] = useState<{
    address: string;
    hasCode: boolean;
    bytecodeLength: number;
  } | null>(null);

  const [walletInput, setWalletInput] = useState('');
  const [checkingWallet, setCheckingWallet] = useState(false);
  const [walletError, setWalletError] = useState('');
  const [walletStatus, setWalletStatus] = useState<{
    address: string;
    isDelegated: boolean;
    delegateAddress: string | null;
    matchesAutosweeper: boolean;
    hasCode: boolean;
  } | null>(null);

  const handleCheckSupport = async () => {
    setRpcError('');
    setRpcResult(null);
    if (!isValidRpcUrl(rpcUrl)) {
      setRpcError('Enter a valid http:// or https:// EVM RPC URL.');
      return;
    }
    setCheckingRpc(true);
    try {
      const res = await checkChainRpcSupport(rpcUrl.trim());
      setRpcResult(res);
    } catch (err) {
      setRpcError(
        err instanceof Error ? err.message : 'Unable to reach RPC endpoint.'
      );
    } finally {
      setCheckingRpc(false);
    }
  };

  const handleCheckContract = async () => {
    setContractError('');
    setContractStatus(null);
    if (!isValidRpcUrl(rpcUrl)) {
      setContractError('Provide a valid RPC URL in step 01 first.');
      return;
    }
    if (!isValidAddress(contractInput)) {
      setContractError('Enter a valid 0x EVM contract address.');
      return;
    }
    setCheckingContract(true);
    try {
      const info = await inspectAddressBytecode(
        rpcUrl.trim(),
        contractInput.trim() as `0x${string}`
      );
      setContractStatus({
        address: contractInput.trim(),
        hasCode: info.hasCode,
        bytecodeLength: info.bytecodeLength,
      });
    } catch (err) {
      setContractError(
        err instanceof Error ? err.message : 'Failed to inspect bytecode.'
      );
    } finally {
      setCheckingContract(false);
    }
  };

  const handleCheckWallet = async () => {
    setWalletError('');
    setWalletStatus(null);
    if (!isValidRpcUrl(rpcUrl)) {
      setWalletError('Provide a valid RPC URL in step 01 first.');
      return;
    }
    if (!isValidAddress(walletInput)) {
      setWalletError('Enter a valid 0x wallet address.');
      return;
    }
    setCheckingWallet(true);
    try {
      const info = await inspectAddressBytecode(
        rpcUrl.trim(),
        walletInput.trim() as `0x${string}`
      );
      setWalletStatus({
        address: walletInput.trim(),
        isDelegated: info.isDelegated,
        delegateAddress: info.delegateAddress,
        matchesAutosweeper: info.matchesAutosweeper,
        hasCode: info.hasCode,
      });
    } catch (err) {
      setWalletError(
        err instanceof Error ? err.message : 'Failed to check wallet delegation.'
      );
    } finally {
      setCheckingWallet(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="chamfer-tr bg-navy-900 dark:bg-navy-900 border border-navy-800 dark:border-navy-700 p-8 sm:p-12 text-white">
        <p className="font-mono text-xs text-teal-300">/Advanced</p>
        <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
              Any EIP-7702 chain
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              For EVM networks not listed in the preset dropdown, verify RPC connectivity, inspect the {BRAND_NAME} delegation contract bytecode, and check whether any wallet currently has an active EIP-7702 delegate.
            </p>
          </div>
          <div className="rounded-md bg-lime-400 px-5 py-3 text-navy-950 shrink-0 min-w-[140px]">
            <p className="text-[11px] font-semibold uppercase tracking-wide">Chain ID</p>
            <p className="font-mono text-2xl font-bold tabular-nums">
              {rpcResult ? rpcResult.chainId : '—'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10 space-y-6">
        {/* Step 01: Check RPC Support */}
        <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
            /01 Check EIP-7702 support
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Select a preset EVM chain or paste any custom JSON-RPC URL to inspect chain ID, block height, and gas price live.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {EVM_CHAINS.slice(0, 6).map((chain) => (
              <button
                key={chain.id}
                type="button"
                onClick={() => setRpcUrl(chain.rpcUrl)}
                className="rounded-md border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 px-2.5 py-1 text-xs font-medium text-navy-900 dark:text-slate-200 hover:border-teal-500 transition-colors cursor-pointer"
              >
                {chain.name}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              value={rpcUrl}
              onChange={(e) => setRpcUrl(e.target.value)}
              placeholder="Enter the chain RPC URL (https://...)"
              aria-label="Chain RPC URL"
              className="h-11 flex-1 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3.5 font-mono text-sm text-navy-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleCheckSupport}
              disabled={checkingRpc || !rpcUrl.trim()}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-navy-900 dark:bg-teal-500 px-5 text-sm font-semibold text-white dark:text-navy-950 hover:bg-navy-800 dark:hover:bg-teal-400 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {checkingRpc && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Check support</span>
            </button>
          </div>

          {rpcError && (
            <p className="mt-3 flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{rpcError}</span>
            </p>
          )}

          {rpcResult && (
            <div className="mt-5 rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Chain ID</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-navy-900 dark:text-white tabular-nums">
                    {rpcResult.chainId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Latest Block</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-navy-900 dark:text-white tabular-nums">
                    {rpcResult.blockNumber.toString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Current Gas Price</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-navy-900 dark:text-white tabular-nums">
                    {Number(rpcResult.gasPriceGwei).toFixed(3)} gwei
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200 dark:border-navy-800 pt-4">
                <p className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400 mt-0.5" />
                  <span>{rpcResult.statusNote}</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCustomRpc?.(rpcResult.rpcUrl, rpcResult.chainId);
                    onNavigate('/dashboard');
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Use in Dashboard</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Step 02: Delegation contract check */}
        <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
            /02 Check Delegation Contract Deployment
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Verify whether the {BRAND_NAME} delegation contract has deployed bytecode on the RPC network entered above.
          </p>

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={contractInput}
              onChange={(e) => setContractInput(e.target.value)}
              aria-label="Delegation contract address"
              className="h-11 flex-1 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3.5 font-mono text-sm text-navy-900 dark:text-slate-100"
            />
            <CopyButton value={contractInput} label="Copy" className="h-11 px-4" />
            <button
              type="button"
              onClick={handleCheckContract}
              disabled={checkingContract}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-navy-900 dark:border-teal-500 px-5 text-sm font-semibold text-navy-900 dark:text-teal-400 hover:bg-navy-900 hover:text-white dark:hover:bg-teal-500 dark:hover:text-navy-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {checkingContract && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Check deployment status</span>
            </button>
          </div>

          {contractError && (
            <p className="mt-3 flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{contractError}</span>
            </p>
          )}

          {contractStatus && (
            <div className="mt-4 rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 p-4 text-sm">
              {contractStatus.hasCode ? (
                <p className="flex items-center gap-2 text-teal-700 dark:text-teal-300 font-medium">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Contract bytecode detected ({contractStatus.bytecodeLength.toLocaleString()} bytes) at{' '}
                    <code className="font-mono text-xs">{contractStatus.address}</code>.
                  </span>
                </p>
              ) : (
                <p className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    No contract bytecode found on this RPC at <code className="font-mono text-xs">{contractStatus.address}</code> (EOA or undeployed on this chain).
                  </span>
                </p>
              )}
            </div>
          )}
        </section>

        {/* Step 03: Inspect EOA EIP-7702 delegation */}
        <section className="rounded-lg border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-900 p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
            /03 Inspect Wallet EIP-7702 Delegation
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Check any wallet address to see if it currently carries an EIP-7702 <code className="font-mono text-xs">0xef0100</code> delegation designator pointing to an attacker contract or {BRAND_NAME}.
          </p>

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={walletInput}
              onChange={(e) => setWalletInput(e.target.value)}
              placeholder="0x... wallet address"
              aria-label="Wallet address to inspect"
              className="h-11 flex-1 rounded-md border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-3.5 font-mono text-sm text-navy-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleCheckWallet}
              disabled={checkingWallet}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-300 dark:border-navy-700 px-5 text-sm font-semibold text-navy-900 dark:text-white hover:border-teal-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {checkingWallet && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Inspect delegation</span>
            </button>
          </div>

          {walletError && (
            <p className="mt-3 flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{walletError}</span>
            </p>
          )}

          {walletStatus && (
            <div className="mt-4 rounded-md border border-slate-200 dark:border-navy-700 bg-[#f6f9f9] dark:bg-navy-950 p-4 text-sm space-y-2">
              {walletStatus.isDelegated ? (
                <>
                  <p className="font-semibold text-navy-900 dark:text-white">
                    Active EIP-7702 delegation detected
                  </p>
                  <p className="font-mono text-xs break-all text-teal-700 dark:text-teal-300">
                    Delegate: {walletStatus.delegateAddress}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {walletStatus.matchesAutosweeper
                      ? `Matches configured ${BRAND_NAME} delegation contract.`
                      : 'Points to a different contract address — verify before transacting.'}
                  </p>
                </>
              ) : (
                <p className="text-slate-700 dark:text-slate-300">
                  {walletStatus.hasCode
                    ? 'Address contains non-7702 smart contract bytecode.'
                    : 'Standard EOA with no active EIP-7702 delegation on this network.'}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
