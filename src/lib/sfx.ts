// src/lib/sfx.ts
"use client";

type PlayOptions = {
  volume?: number;       // 0..1
  loop?: boolean;
  rate?: number;         // playbackRate
  fromStart?: boolean;   // restart if already playing
};

// Keep one audio element per url (good for quick replay)
const pool = new Map<string, HTMLAudioElement>();

function getAudio(url: string) {
  let a = pool.get(url);
  if (!a) {
    a = new Audio(url);
    a.preload = "auto";
    pool.set(url, a);
  }
  return a;
}

/**
 * Play a sound effect by URL.
 * Must be triggered by a user gesture at least once (click/tap) on many browsers.
 */
export async function playSfx(url: string | null | undefined, opts: PlayOptions = {}) {
  if (!url) return;

  const {
    volume = 1,
    loop = false,
    rate = 1,
    fromStart = true,
  } = opts;

  const a = getAudio(url);

  a.loop = loop;
  a.volume = Math.min(1, Math.max(0, volume));
  a.playbackRate = rate;

  if (fromStart) {
    try {
      a.currentTime = 0;
    } catch {
      // some streams disallow setting currentTime before metadata loads
    }
  }

  try {
    await a.play();
  } catch {
    // Autoplay might be blocked if not initiated by a user action
  }
}

export function stopSfx(url: string | null | undefined) {
  if (!url) return;
  const a = pool.get(url);
  if (!a) return;
  a.pause();
  try {
    a.currentTime = 0;
  } catch {}
}

export function setSfxEnabled(enabled: boolean) {
  // Optional global mute: just set all volumes to 0 when disabled
  pool.forEach((a) => {
    a.muted = !enabled;
  });
}
