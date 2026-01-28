// src/lib/timerSfx.ts
type TimerSfxHandle = {
    stop: () => void;
    isPlaying: () => boolean;
  };
  
  type Options = {
    volume?: number;      // 0..1
    startAtSec?: number;  // start offset inside the audio file
  };
  
  export function playTimerSfxForSeconds(
    audioUrl: string,
    seconds: number,
    opts: Options = {}
  ): TimerSfxHandle {
    const durMs = Math.max(0, Math.floor(seconds * 1000));
    const volume = Math.min(1, Math.max(0, opts.volume ?? 1));
    const startAt = Math.max(0, opts.startAtSec ?? 0);
  
    // nothing to play
    if (!audioUrl || durMs === 0 || typeof window === "undefined") {
      return { stop: () => {}, isPlaying: () => false };
    }
  
    const audio = new Audio(audioUrl);
    audio.preload = "auto";
    audio.volume = volume;
    audio.loop = true; // ✅ keep playing even if file shorter than requested time
  
    let stopped = false;
    let timerId: number | null = null;
  
    const safeStop = () => {
      if (stopped) return;
      stopped = true;
  
      if (timerId) window.clearTimeout(timerId);
      timerId = null;
  
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {}
    };
  
    // Try to start immediately (must be triggered by user gesture for best reliability)
    const start = async () => {
      try {
        // wait until metadata is ready then seek (optional)
        audio.addEventListener(
          "loadedmetadata",
          () => {
            try {
              if (startAt > 0 && Number.isFinite(audio.duration) && startAt < audio.duration) {
                audio.currentTime = startAt;
              }
            } catch {}
          },
          { once: true }
        );
  
        await audio.play();
      } catch {
        // autoplay might be blocked if not triggered by user gesture
        // you can retry from a click handler if needed
      }
  
      // stop after N seconds
      timerId = window.setTimeout(() => {
        safeStop();
      }, durMs);
    };
  
    start();
  
    return {
      stop: safeStop,
      isPlaying: () => !stopped && !audio.paused,
    };
  }
  