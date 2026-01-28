import { api } from "./client";
import type { ApiResponse } from "./types";

export async function createTeams(teams: string[]) {
  return api<ApiResponse<any>>("/teams", {
    method: "POST",
    body: { teams },
  });
}
