'use client';

import { useLeaderboard } from '@/hooks/useSubgraph';

function truncate(addr: string) {
  return addr.slice(0, 6) + '…' + addr.slice(-4);
}

const MEDALS = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

export function Leaderboard() {
  const { entries, loading } = useLeaderboard();

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Mint Leaderboard</h2>

      {loading && (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-10 rounded-lg" />
          ))}
        </div>
      )}

      {!loading && entries.length === 0 && (
        <div className="text-base-content/50 text-sm text-center py-4">
          No data yet.
        </div>
      )}

      {!loading && entries.length > 0 && (
        <div className="overflow-x-auto">
          <table className="table table-zebra w-full text-sm">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Wallet</th>
                <th className="text-right">NFTs Minted</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e, i) => (
                <tr key={e.address}>
                  <td className="text-lg">{MEDALS[i] ?? i + 1}</td>
                  <td>
                    <a
                      href={`https://sepolia.arbiscan.io/address/${e.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link link-hover font-mono"
                      title={e.address}
                    >
                      {truncate(e.address)}
                    </a>
                  </td>
                  <td className="text-right font-bold">{e.mintCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
