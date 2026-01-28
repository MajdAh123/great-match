import type { Game2QuestionsPayload, Game2QuestionItem, Game2Response } from "./game2Types";

export function normalizeGame2Payload(res: Game2Response): Game2QuestionsPayload {
  const data = res.data;

  // ✅ already grouped
  if (data && typeof data === "object" && "red" in data && "blue" in data) {
    return data as Game2QuestionsPayload;
  }

  // ✅ flat list -> group by team
  const list = (data ?? []) as Game2QuestionItem[];
  return {
    red: list.filter((q) => q.team === "red"),
    blue: list.filter((q) => q.team === "blue"),
  };
}
