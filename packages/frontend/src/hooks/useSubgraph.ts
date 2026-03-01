'use client';

import { useEffect, useState } from 'react';
import { SUBGRAPH_URL } from '@/config/contract';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface RecentMint {
  tokenId: string;
  minter: string;
  timestamp: string;
  txHash: string;
}

export interface LeaderboardEntry {
  address: string;
  mintCount: number;
}

// ── Recent mints (last 12 Transfer events from zero address) ──────────────────

const RECENT_MINTS_QUERY = `
  query RecentMints {
    transfers(
      first: 12
      orderBy: blockTimestamp
      orderDirection: desc
      where: { from: "0x0000000000000000000000000000000000000000" }
    ) {
      id
      token { tokenId }
      to { id }
      blockTimestamp
      transactionHash
    }
  }
`;

// ── Leaderboard (top 5 minters by NFT count) ──────────────────────────────────

const LEADERBOARD_QUERY = `
  query Leaderboard {
    accounts(
      first: 5
      orderBy: mintCount
      orderDirection: desc
      where: { mintCount_gt: 0 }
    ) {
      id
      mintCount
    }
  }
`;

// Fallback: derive leaderboard from transfers if mintCount field not available
const LEADERBOARD_FALLBACK_QUERY = `
  query LeaderboardFallback {
    transfers(
      first: 500
      orderBy: blockTimestamp
      orderDirection: desc
      where: { from: "0x0000000000000000000000000000000000000000" }
    ) {
      to { id }
    }
  }
`;

async function gql<T>(query: string): Promise<T> {
  const res = await fetch(SUBGRAPH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0].message);
  return json.data as T;
}

export function useRecentMints() {
  const [mints, setMints]   = useState<RecentMint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetch = async () => {
      try {
        const data = await gql<{
          transfers: Array<{
            id: string;
            token: { tokenId: string };
            to: { id: string };
            blockTimestamp: string;
            transactionHash: string;
          }>;
        }>(RECENT_MINTS_QUERY);

        if (active) {
          setMints(
            data.transfers.map((t) => ({
              tokenId: t.token.tokenId,
              minter: t.to.id,
              timestamp: t.blockTimestamp,
              txHash: t.transactionHash,
            }))
          );
        }
      } catch {
        // subgraph not yet deployed — return empty
      } finally {
        if (active) setLoading(false);
      }
    };

    fetch();
    const id = setInterval(fetch, 30_000);
    return () => { active = false; clearInterval(id); };
  }, []);

  return { mints, loading };
}

export function useLeaderboard() {
  const [entries, setEntries]  = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading]  = useState(true);

  useEffect(() => {
    let active = true;

    const fetch = async () => {
      try {
        // Try native mintCount field first
        const data = await gql<{
          accounts: Array<{ id: string; mintCount: string }>;
        }>(LEADERBOARD_QUERY);

        if (active) {
          setEntries(
            data.accounts.map((a) => ({
              address: a.id,
              mintCount: parseInt(a.mintCount, 10),
            }))
          );
        }
      } catch {
        // Fallback: tally from raw transfers
        try {
          const fb = await gql<{
            transfers: Array<{ to: { id: string } }>;
          }>(LEADERBOARD_FALLBACK_QUERY);

          const counts: Record<string, number> = {};
          for (const t of fb.transfers) {
            counts[t.to.id] = (counts[t.to.id] || 0) + 1;
          }
          const sorted = Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([address, mintCount]) => ({ address, mintCount }));

          if (active) setEntries(sorted);
        } catch { /* swallow */ }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetch();
    const id = setInterval(fetch, 60_000);
    return () => { active = false; clearInterval(id); };
  }, []);

  return { entries, loading };
}
