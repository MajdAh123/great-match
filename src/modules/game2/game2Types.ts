import type { Team } from "@/components/Game2/types";

export type Game2QuestionItem = {
  id: number;
  team: Team; // "red" | "blue"
  title: string; // "HIGH PRESS", "COUNTERATTACK", ...
  question: string;
  timer: number; // minutes or seconds depending on your API (you use minutes in popup)
  is_opened: boolean;
};

export type Game2QuestionsPayload = {
  red: Game2QuestionItem[];
  blue: Game2QuestionItem[];
};

export type Game2Response = {
  success: boolean;
  data: Game2QuestionsPayload | Game2QuestionItem[]; 
  // ✅ supports either grouped {red,blue} OR flat array
};
