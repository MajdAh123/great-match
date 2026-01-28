// src/components/UI/useCountdown.ts
"use client";

import * as React from "react";

function clampInt(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.floor(n));
}

export function useCountdownSeconds(
  initialSeconds: number,
  enabled: boolean
) {
  const [secondsLeft, setSecondsLeft] = React.useState(() => clampInt(initialSeconds));

  // reset when initial changes or enabled becomes true
  React.useEffect(() => {
    if (!enabled) return;
    setSecondsLeft(clampInt(initialSeconds));
  }, [initialSeconds, enabled]);

  React.useEffect(() => {
    if (!enabled) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [enabled]);

  const finished = secondsLeft === 0;
  const danger = secondsLeft > 0 && secondsLeft < 10;

  return { secondsLeft, finished, danger };
}

export function formatMMSS(totalSeconds: number) {
  const s = clampInt(totalSeconds);
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}
