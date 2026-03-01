'use client';

import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  /** Seconds remaining until end of current phase */
  secondsLeft: number;
  /** Label shown above the countdown, e.g. "Allowlist ends in" */
  label: string;
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function CountdownTimer({ secondsLeft, label }: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(secondsLeft);

  // Sync when prop changes (new phase boundary)
  useEffect(() => {
    setRemaining(secondsLeft);
  }, [secondsLeft]);

  // Tick every second client-side
  useEffect(() => {
    if (remaining <= 0) return;
    const id = setInterval(() => setRemaining((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [remaining]);

  const days    = Math.floor(remaining / 86400);
  const hours   = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const secs    = remaining % 60;

  return (
    <div className="text-center">
      <p className="text-sm text-base-content/60 mb-2">{label}</p>
      <div className="flex gap-2 justify-center">
        {[
          { val: days,    unit: 'days' },
          { val: hours,   unit: 'hours' },
          { val: minutes, unit: 'min' },
          { val: secs,    unit: 'sec' },
        ].map(({ val, unit }) => (
          <div key={unit} className="flex flex-col items-center">
            <div className="bg-neutral text-neutral-content rounded-lg w-14 h-14 flex items-center justify-center text-2xl font-mono font-bold">
              {pad(val)}
            </div>
            <span className="text-xs mt-1 text-base-content/50">{unit}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
