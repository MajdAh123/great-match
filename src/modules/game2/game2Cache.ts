import type { Game2QuestionsPayload } from "./game2Types";

const KEY_PREFIX = "gm_game2_questions_v1";

function cacheKey(roomId: number) {
  return `${KEY_PREFIX}:${roomId}`;
}

export function loadGame2Cache(roomId: number): Game2QuestionsPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(cacheKey(roomId));
    if (!raw) return null;
    return JSON.parse(raw) as Game2QuestionsPayload;
  } catch {
    return null;
  }
}

export function saveGame2Cache(roomId: number, data: Game2QuestionsPayload) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(cacheKey(roomId), JSON.stringify(data));
  } catch {}
}

export function clearGame2Cache(roomId: number) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(cacheKey(roomId));
}
