
import * as React from "react";

type Options = {
  autoStart?: boolean;            // default true
  intervalMs?: number;            // default 1000
  onFinish?: () => void;          // fires once when hits 0
};

export function useCountdown(initialSeconds: number, opts: Options = {}) {
  const { autoStart = true, intervalMs = 1000, onFinish } = opts;

  const [secondsLeft, setSecondsLeft] = React.useState(() => Math.max(0, Math.floor(initialSeconds)));
  const [isRunning, setIsRunning] = React.useState(autoStart);

  const finishedRef = React.useRef(false);

  const reset = React.useCallback((newSeconds?: number) => {
    finishedRef.current = false;
    setSecondsLeft(Math.max(0, Math.floor(newSeconds ?? initialSeconds)));
    setIsRunning(autoStart);
  }, [initialSeconds, autoStart]);

  const start = React.useCallback(() => setIsRunning(true), []);
  const pause = React.useCallback(() => setIsRunning(false), []);

  React.useEffect(() => {
    if (!isRunning) return;
    if (secondsLeft <= 0) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [isRunning, secondsLeft, intervalMs]);

  React.useEffect(() => {
    if (secondsLeft !== 0) return;
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish?.();
  }, [secondsLeft, onFinish]);

  return {
    secondsLeft,
    isRunning,
    start,
    pause,
    reset,
    setSecondsLeft, // optional: if you want manual control
  };
}
