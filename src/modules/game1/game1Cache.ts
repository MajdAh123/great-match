import type { Game1Question } from "./game1Types";

const KEY_PREFIX = "gm_game1_questions_v1";

function cacheKey(roomId: number) {
  return `${KEY_PREFIX}:${roomId}`;
}

export function loadGame1Cache(roomId: number): Game1Question[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(cacheKey(roomId));
    if (!raw) return null;
    return JSON.parse(raw) as Game1Question[];
  } catch {
    return null;
  }
}

export function saveGame1Cache(roomId: number, data: Game1Question[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(cacheKey(roomId), JSON.stringify(data));
  } catch {}
}

export function clearGame1Cache(roomId: number) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(cacheKey(roomId));
}
