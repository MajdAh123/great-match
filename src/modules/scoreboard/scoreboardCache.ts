import type { ScoreboardTeam } from "./scoreboardTypes";

const KEY = "scoreboard_cache_v1";
const SCOREBOARD_EVENT = "gm:scoreboard-updated";

export function cacheKey(roomId: number | null) {
  return roomId ? `${KEY}_${roomId}` : "";
}

export function loadScoreboardCache(roomId: number | null): ScoreboardTeam[] {
  if (typeof window === "undefined") return [];
  if (!roomId) return [];
  try {
    const raw = localStorage.getItem(cacheKey(roomId));
    if (!raw) return [];
    return JSON.parse(raw) as ScoreboardTeam[];
  } catch {
    return [];
  }
}

export function saveScoreboardCache(roomId: number | null, teams: ScoreboardTeam[]) {
  if (typeof window === "undefined") return;
  if (!roomId) return;

  const key = cacheKey(roomId);
  localStorage.setItem(key, JSON.stringify(teams));

  // ✅ realtime update in SAME TAB
  window.dispatchEvent(
    new CustomEvent(SCOREBOARD_EVENT, { detail: { roomId, key } })
  );
}

export function scoreboardEventName() {
  return SCOREBOARD_EVENT;
}
