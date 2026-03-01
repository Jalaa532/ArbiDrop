'use client';

import { useState } from 'react';
import { formatEther } from 'viem';
import { useMint } from '@/hooks/useNftDrop';

interface MintPanelProps {
  phase: number;
  isAllowlisted: boolean;
  mintedByWallet: number;
  totalMinted: number;
  maxSupply: number;
  connected: boolean;
}

const PHASE_PRICE: Record<number, bigint> = {
  1: 1_000_000_000_000n, // 0.000001 ETH
  2: 1_000_000_000_000n, // 0.000001 ETH
};

const PHASE_LIMIT: Record<number, number> = {
  1: 2,
  2: 1,
};

export function MintPanel({
  phase,
  isAllowlisted,
  mintedByWallet,
  totalMinted,
  maxSupply,
  connected,
}: MintPanelProps) {
  const { mint, isPending, isConfirming, isSuccess, error, reset } = useMint(phase);
  const [lastTx, setLastTx] = useState<string | null>(null);

  const soldOut      = totalMinted >= maxSupply;
  const phaseClosed  = phase === 0;
  const notEligible  = phase === 1 && !isAllowlisted;
  const limitReached = PHASE_LIMIT[phase] !== undefined && mintedByWallet >= PHASE_LIMIT[phase];

  const canMint = connected && !soldOut && !phaseClosed && !notEligible && !limitReached;

  const price = PHASE_PRICE[phase];

  function handleMint() {
    reset();
    setLastTx(null);
    mint();
  }

  // ── Eligibility summary ────────────────────────────────────────────────────
  function eligibilityMsg(): { msg: string; ok: boolean } {
    if (!connected)      return { msg: 'Connect your wallet to mint.', ok: false };
    if (soldOut)         return { msg: 'Sold out!', ok: false };
    if (phaseClosed)     return { msg: 'The drop is not active.', ok: false };
    if (notEligible)     return { msg: 'Your wallet is not on the allowlist.', ok: false };
    if (limitReached)    return { msg: `You have already minted the max (${PHASE_LIMIT[phase]}) for this phase.`, ok: false };
    const remaining = PHASE_LIMIT[phase] - mintedByWallet;
    return { msg: `You can mint ${remaining} more NFT${remaining !== 1 ? 's' : ''} in this phase.`, ok: true };
  }

  const { msg, ok } = eligibilityMsg();

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body gap-4">
        <h2 className="card-title text-lg">Mint Your ArbiDrop NFT</h2>

        {/* Eligibility */}
        <div className={`alert ${ok ? 'alert-success' : 'alert-warning'} py-2 text-sm`}>
          {msg}
        </div>

        {/* Price info */}
        {price !== undefined && !phaseClosed && !soldOut && (
          <div className="flex justify-between text-sm text-base-content/70">
            <span>Price per NFT</span>
            <span className="font-semibold">{formatEther(price)} ETH</span>
          </div>
        )}
        {PHASE_LIMIT[phase] !== undefined && !phaseClosed && (
          <div className="flex justify-between text-sm text-base-content/70">
            <span>You have minted</span>
            <span className="font-semibold">
              {mintedByWallet} / {PHASE_LIMIT[phase]}
            </span>
          </div>
        )}

        {/* Mint button */}
        <button
          className="btn btn-primary w-full"
          onClick={handleMint}
          disabled={!canMint || isPending || isConfirming}
        >
          {isPending    ? <span className="loading loading-spinner" />  : null}
          {isConfirming ? <span className="loading loading-spinner" />  : null}
          {isPending    ? 'Confirm in wallet…'  :
           isConfirming ? 'Confirming…'          :
           canMint      ? `Mint for ${price !== undefined ? formatEther(price) : '?'} ETH` :
                          'Unavailable'}
        </button>

        {/* Success */}
        {isSuccess && (
          <div className="alert alert-success text-sm">
            ✅ Minted! Your random ArbiDrop NFT has been assigned.
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="alert alert-error text-xs break-all">
            ❌ {error.message.slice(0, 200)}
          </div>
        )}
      </div>
    </div>
  );
}
