// src/modules/games/gamesApi.ts
import { apiFetch } from "@/lib/apiClient";
import type { GetGamesResponse, UpdateGameStatusResponse } from "./gamesTypes";

export function getGames(token: string) {
  return apiFetch<GetGamesResponse>("/games", { token });
}

export function updateGameStatus(token: string, gameId: number) {
  return apiFetch<UpdateGameStatusResponse>("/games/update-status", {
    method: "POST",
    token,
    body: { game_id: gameId },
  });
}


export function completeGame(token: string, gameId: number) {
    return apiFetch<{ success: boolean }>("/games/complete", {
      method: "POST",
      token,
      body: { game_id: gameId },
    });
  }