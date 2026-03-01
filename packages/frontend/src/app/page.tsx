'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import {
  useTotalMinted,
  useMaxSupply,
  useCurrentPhase,
  useSecondsUntilNextPhase,
  useIsAllowlisted,
  useMintedBy,
} from '@/hooks/useNftDrop';
import { PhaseBanner }    from '@/components/PhaseBanner';
import { CountdownTimer } from '@/components/CountdownTimer';
import { MintProgress }   from '@/components/MintProgress';
import { MintPanel }      from '@/components/MintPanel';
import { Gallery }        from '@/components/Gallery';
import { Leaderboard }    from '@/components/Leaderboard';

const PHASE_COUNTDOWN_LABEL: Record<number, string> = {
  0: '',
  1: 'Allowlist phase ends in',
  2: 'Public mint closes in',
};

export default function MintPage() {
  const { address, isConnected } = useAccount();

  // ── Contract reads ─────────────────────────────────────────────────────────
  const { data: totalMinted }     = useTotalMinted();
  const { data: maxSupply }       = useMaxSupply();
  const { data: phase }           = useCurrentPhase();
  const { data: secondsLeft }     = useSecondsUntilNextPhase();
  const { data: isAllowlisted }   = useIsAllowlisted(address);
  const { data: mintedByWallet }  = useMintedBy(address);

  const mintedN     = Number(totalMinted ?? 0n);
  const maxN        = Number(maxSupply   ?? 500n);
  const phaseN      = Number(phase       ?? 0n);
  const secsLeft    = Number(secondsLeft ?? 0n);
  const allowlisted = Boolean(isAllowlisted);
  const walletMinted = Number(mintedByWallet ?? 0n);

  return (
    <main className="min-h-screen bg-gradient-to-br from-base-300 to-base-200">
      {/* ── Navbar ────────────────────────────────────────────────────────────── */}
      <div className="navbar bg-base-100/80 backdrop-blur sticky top-0 z-10 shadow-sm">
        <div className="flex-1 gap-2">
          <span className="text-xl font-extrabold tracking-tight">ArbiDrop</span>
          <span className="badge badge-ghost text-xs">Arbitrum Sepolia</span>
        </div>
        <div className="flex-none">
          <ConnectButton chainStatus="icon" showBalance={false} />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">

        {/* ── Hero ──────────────────────────────────────────────────────────────── */}
        <div className="text-center space-y-3">
          <h1 className="text-5xl font-extrabold tracking-tight">
            10 NFTs.<br className="sm:hidden" /> Zero reveal.
          </h1>
          <p className="text-base-content/60 max-w-md mx-auto">
            A limited drop for early Arbitrum community members.
            Each mint receives a randomly assigned token ID on-chain — no waiting, no reveal.
          </p>
        </div>

        {/* ── Phase banner + countdown ───────────────────────────────────────────── */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body items-center gap-5">
            <PhaseBanner phase={phaseN as 0 | 1 | 2} totalMinted={mintedN} maxSupply={maxN} />

            {phaseN !== 0 && mintedN < maxN && secsLeft > 0 && (
              <CountdownTimer
                secondsLeft={secsLeft}
                label={PHASE_COUNTDOWN_LABEL[phaseN] ?? ''}
              />
            )}

            <div className="w-full max-w-sm">
              <MintProgress minted={mintedN} total={maxN} />
            </div>
          </div>
        </div>

        {/* ── Mint panel ────────────────────────────────────────────────────────── */}
        <MintPanel
          phase={phaseN}
          isAllowlisted={allowlisted}
          mintedByWallet={walletMinted}
          totalMinted={mintedN}
          maxSupply={maxN}
          connected={isConnected}
        />

        {/* ── Subgraph-powered sections ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <Gallery />
          </div>
          <div>
            <Leaderboard />
          </div>
        </div>

      </div>
    </main>
  );
}
