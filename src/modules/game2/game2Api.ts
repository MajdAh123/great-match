import { apiFetch } from "@/lib/apiClient";
import type { Game2Response } from "./game2Types";

export function getGame2Questions(token: string) {
  return apiFetch<Game2Response>("/questions", {
    method: "POST",
    token,
    body: { game_id: 2 },
  });
}

export function openGame2Question(token: string, questionId: number) {
  return apiFetch<{ success: boolean }>(`/questions/open`, {
    method: "POST",
    token,
    body: { question_id: questionId },
  });
}
