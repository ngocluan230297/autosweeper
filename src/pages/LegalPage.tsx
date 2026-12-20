import { BRAND_NAME, DELEGATION_CONTRACT_ADDRESS, X_HANDLE, X_URL } from '../lib/chains';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export function LegalPage({ mode }: LegalPageProps) {
  const isPrivacy = mode === 'privacy';

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-slate-200 dark:border-navy-800 pb-8">
        <p className="font-mono text-xs text-teal-600 dark:text-teal-400">
          {isPrivacy ? '/Privacy' : '/Terms'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Last updated December 2026
        </p>
      </div>

      <article className="mt-8 space-y-8 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        {isPrivacy ? (
          <>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                1. Client-side key handling
              </h2>
              <p>
                {BRAND_NAME} operates strictly inside your web browser. Private keys generated or imported for sponsor or compromised EVM wallets are never transmitted to, stored on, or processed by any remote server controlled by {BRAND_NAME}.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                2. Local browser storage
              </h2>
              <p>
                Sponsor wallet credentials, theme preference, referral codes, and local rescue history entries (which never store compromised private keys) are saved solely in your browser’s localStorage. Clearing site data permanently removes them.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                3. Direct blockchain RPC requests
              </h2>
              <p>
                When checking balances, inspecting bytecode, estimating gas, or broadcasting signed transactions, your browser connects directly to the EVM JSON-RPC endpoint for the selected or custom network.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                1. Authorized recovery use only
              </h2>
              <p>
                {BRAND_NAME} is provided exclusively for recovering assets from EVM wallets that you legally own or are explicitly authorized to manage. You are solely responsible for verifying the destination wallet address and calldata before broadcasting.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                2. EIP-7702 delegation awareness
              </h2>
              <p>
                Signing an EIP-7702 authorization delegates execution behavior of an EOA to the configured smart contract (<code className="font-mono text-xs">{DELEGATION_CONTRACT_ADDRESS}</code> by default). Always verify contract bytecode on the target network using the Advanced inspector before signing.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                3. Non-custodial operation &amp; contact
              </h2>
              <p>
                Transactions on public blockchains are irreversible. {BRAND_NAME} does not guarantee recovery against competing MEV bots or already-drained balances. For updates or questions, contact{' '}
                <a
                  href={X_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-600 dark:text-teal-400 underline"
                >
                  {X_HANDLE}
                </a>
                .
              </p>
            </section>
          </>
        )}
      </article>
    </main>
  );
}
