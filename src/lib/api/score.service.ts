import { api } from "./client";
import type { ApiResponse } from "./types";

export async function getScoreboard() {
  return api<ApiResponse<any>>("/scoreboard");
}

export async function getGoalHistory() {
  return api<ApiResponse<any>>("/goal-history");
}

export async function incrementPoints(game_id: number, teams: { team_id: number; value: number }[]) {
  // Postman: POST /increment-points
  return api<ApiResponse<any>>("/increment-points", {
    method: "POST",
    body: { game_id, teams },
  });
}

export async function incrementGoals(team_id: number) {
  // Postman: POST /increment-goals
  return api<ApiResponse<any>>("/increment-goals", {
    method: "POST",
    body: { team_id },
  });
}
