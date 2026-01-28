import type { GameItem, GameStatus } from "./gamesTypes";

function isGameStatus(v: any): v is GameStatus {
  return v === "active" || v === "completed" || v === "locked";
}

export function normalizeGames(list: { id: number; name: string; status: string }[]): GameItem[] {
  return (list ?? []).map((g) => ({
    id: g.id,
    name: g.name,
    status: isGameStatus(g.status) ? g.status : "locked",
  }));
}
