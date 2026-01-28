import { api } from "./client";
import type { ApiResponse } from "./types";

export async function listGames() {
  return api<ApiResponse<any>>("/games");
}

export async function updateGameStatus(game_id: number) {
  return api<ApiResponse<any>>("/games/update-status", {
    method: "POST",
    body: { game_id },
  });
}
