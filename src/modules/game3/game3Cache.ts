import type { Game3CardItem } from "./game3Types";

const KEY_PREFIX = "gm_game3_questions_v1";

function cacheKey(roomId: number) {
  return `${KEY_PREFIX}:${roomId}`;
}

export function loadGame3Cache(roomId: number): Game3CardItem[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(cacheKey(roomId));
    if (!raw) return null;
    return JSON.parse(raw) as Game3CardItem[];
  } catch {
    return null;
  }
}

export function saveGame3Cache(roomId: number, data: Game3CardItem[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(cacheKey(roomId), JSON.stringify(data));
  } catch {}
}

export function clearGame3Cache(roomId: number) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(cacheKey(roomId));
}
