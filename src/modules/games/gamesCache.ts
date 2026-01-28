import type { GameItem } from "./gamesTypes";

const KEY = (roomId: number) => `greatmatch_games_${roomId}`;
const TS_KEY = (roomId: number) => `greatmatch_games_${roomId}_ts`;

const TTL_MS = 1000 * 60 * 5; // 5 minutes

export function loadGamesCache(roomId: number): GameItem[] | null {
  if (typeof window === "undefined") return null;

  const tsRaw = localStorage.getItem(TS_KEY(roomId));
  const ts = tsRaw ? Number(tsRaw) : 0;

  if (!ts || Date.now() - ts > TTL_MS) return null;

  const raw = localStorage.getItem(KEY(roomId));
  if (!raw) return null;

  try {
    return JSON.parse(raw) as GameItem[];
  } catch {
    return null;
  }
}

export function saveGamesCache(roomId: number, games: GameItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY(roomId), JSON.stringify(games));
  localStorage.setItem(TS_KEY(roomId), String(Date.now()));
}

export function clearGamesCache(roomId: number) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY(roomId));
  localStorage.removeItem(TS_KEY(roomId));
}
