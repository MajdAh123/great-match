import { apiFetch } from "@/lib/apiClient";
import type { Game1Response } from "./game1Types";

export function getGame1Questions(token: string) {
  return apiFetch<Game1Response>("/questions/game-1", { token });
}

// ✅ open question
export function openGame1Question(token: string, questionId: number) {
  return apiFetch<{ success: boolean }>(`/questions/open`, {
    method: "POST",
    token,
    body: { question_id: questionId },
  });
}
