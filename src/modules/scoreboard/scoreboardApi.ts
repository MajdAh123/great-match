import { apiFetch } from "@/lib/apiClient";
import type {
  GetScoreboardResponse,
  IncrementGoalsBody,
  IncrementPointsBody,
  IncrementPointsResponse,
} from "./scoreboardTypes";

export function getScoreboard(token: string) {
  return apiFetch<GetScoreboardResponse>("/scoreboard", { token });
}

export function incrementPoints(token: string, body: IncrementPointsBody) {
  return apiFetch<IncrementPointsResponse>("/increment-points", {
    method: "POST",
    token,
    body,
  });
}

export function incrementGoals(token: string, body: IncrementGoalsBody) {
  return apiFetch<IncrementPointsResponse>("/increment-goals", {
    method: "POST",
    token,
    body,
  });
}
