"use client";

import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import clsx from "clsx";

function formatTime(totalSec: number) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = Math.floor(totalSec % 60);
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function Timer({
  timeLimitSec,
  onTick,
  onExpire,
  paused = false,
}: {
  timeLimitSec: number;
  onTick?: (elapsedSec: number) => void;
  onExpire?: () => void;
  paused?: boolean;
}) {
  const [elapsed, setElapsed] = useState(0);
  const expiredRef = useRef(false);

  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        onTick?.(next);
        if (next >= timeLimitSec && !expiredRef.current) {
          expiredRef.current = true;
          onExpire?.();
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, timeLimitSec]);

  const remaining = Math.max(timeLimitSec - elapsed, 0);
  const lowTime = remaining < 300; // last 5 minutes

  return (
    <div
      className={clsx(
        "flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-sm font-semibold border",
        lowTime
          ? "border-danger text-danger bg-danger/10"
          : "border-[rgb(var(--border))] text-[rgb(var(--text))]"
      )}
    >
      <Clock size={16} />
      {formatTime(remaining)}
    </div>
  );
}
