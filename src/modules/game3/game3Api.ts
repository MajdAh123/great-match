import { apiFetch } from "@/lib/apiClient";
import type { GetGame3Response } from "./game3Types";

export function getGame3Questions(token: string) {
  // ✅ your backend said: post body { game_id: 3 }
  return apiFetch<GetGame3Response>("/questions", {
    method: "POST",
    token,
    body: { game_id: 3 },
  });
}



export function openGame3Question(token: string, questionId: number) {
  return apiFetch<{ success: boolean }>("/questions/open", {
    method: "POST",
    token,
    body: { question_id: questionId },
  });
}
