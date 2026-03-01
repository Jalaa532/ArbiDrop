'use client';

import { useRecentMints } from '@/hooks/useSubgraph';
import { BASE_URI } from '@/config/contract';

function truncate(addr: string) {
  return addr.slice(0, 6) + '…' + addr.slice(-4);
}

// Derive a deterministic placeholder image URL from the tokenId.
// Replace with actual IPFS gateway once metadata is uploaded.
function imageUrl(tokenId: string) {
  // Using a placeholder image service keyed by tokenId for display.
  return `https://api.dicebear.com/8.x/shapes/svg?seed=arbidrop-${tokenId}&size=100`;
}

export function Gallery() {
  const { mints, loading } = useRecentMints();

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Recently Minted</h2>

      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-xl" />
          ))}
        </div>
      )}

      {!loading && mints.length === 0 && (
        <div className="text-base-content/50 text-sm text-center py-8">
          No mints yet — be the first!
        </div>
      )}

      {!loading && mints.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {mints.map((m) => (
            <div
              key={m.txHash}
              className="card bg-base-100 shadow border border-base-200 hover:border-primary transition-colors"
            >
              {/* NFT image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <figure className="px-4 pt-4">
                <img
                  src={imageUrl(m.tokenId)}
                  alt={`ArbiDrop #${m.tokenId}`}
                  className="rounded-lg w-full object-cover aspect-square"
                />
              </figure>

              <div className="card-body p-3 gap-1">
                <p className="font-bold text-sm">#{m.tokenId}</p>
                <p className="text-xs text-base-content/60" title={m.minter}>
                  {truncate(m.minter)}
                </p>
                <a
                  href={`https://sepolia.arbiscan.io/tx/${m.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link link-primary text-xs"
                >
                  Tx ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
