import { api } from "./client";
import type { ApiResponse, QuestionItem } from "./types";

export type QuestionsByTeam = { red: QuestionItem[]; blue: QuestionItem[] };

export async function getGame1Questions() {
  return api<ApiResponse<QuestionItem[]>>("/questions/game-1");
}

export async function getQuestionsByGame(game_id: number) {
  // Postman: POST /questions { game_id }
  return api<ApiResponse<QuestionsByTeam>>("/questions", {
    method: "POST",
    body: { game_id },
  });
}

export async function openQuestion(question_id: number) {
  // Postman: POST /questions/open { question_id }
  return api<ApiResponse<any>>("/questions/open", {
    method: "POST",
    body: { question_id },
  });
}

export async function importQuestions(file: File, game_id: number) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("game_id", String(game_id));

  return api<ApiResponse<any>>("/questions/import", {
    method: "POST",
    body: fd,
  });
}
