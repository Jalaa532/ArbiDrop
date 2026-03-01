'use client';

type Phase = 0 | 1 | 2;

const PHASE_CONFIG: Record<Phase, { label: string; badge: string; description: string }> = {
  0: {
    label: 'CLOSED',
    badge: 'badge-error',
    description: 'The drop has not started yet or has ended.',
  },
  1: {
    label: 'ALLOWLIST',
    badge: 'badge-warning',
    description: 'Phase 1 — Allowlisted wallets only · 0.000001 ETH · Max 2 per wallet',
  },
  2: {
    label: 'PUBLIC MINT',
    badge: 'badge-success',
    description: 'Phase 2 — Open to everyone · 0.000001 ETH · Max 1 per wallet',
  },
};

interface PhaseBannerProps {
  phase: Phase;
  totalMinted: number;
  maxSupply: number;
}

export function PhaseBanner({ phase, totalMinted, maxSupply }: PhaseBannerProps) {
  const cfg = PHASE_CONFIG[phase];
  const soldOut = totalMinted >= maxSupply;

  if (soldOut) {
    return (
      <div className="alert alert-error shadow-lg">
        <span className="text-xl font-bold">SOLD OUT</span>
        <span>All {maxSupply} NFTs have been minted!</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <span className={`badge ${cfg.badge} badge-lg text-sm font-bold px-4 py-3`}>
        {cfg.label}
      </span>
      <p className="text-sm text-base-content/60 text-center">{cfg.description}</p>
    </div>
  );
}
