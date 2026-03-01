'use client';

interface MintProgressProps {
  minted: number;
  total: number;
}

export function MintProgress({ minted, total }: MintProgressProps) {
  const pct = total > 0 ? Math.round((minted / total) * 100) : 0;

  return (
    <div className="w-full">
      <div className="flex justify-between mb-1">
        <span className="text-base font-semibold">
          {minted} <span className="text-base-content/50">/ {total} minted</span>
        </span>
        <span className="text-sm text-base-content/50">{pct}%</span>
      </div>
      <progress
        className="progress progress-primary w-full h-4"
        value={minted}
        max={total}
      />
    </div>
  );
}
