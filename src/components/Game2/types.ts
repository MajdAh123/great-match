// src/components/Game2/types.ts
export type Team = "red" | "blue";

export type TacticKey =
  | "high_press"
  | "counterattack"
  | "tiki_taka"
  | "set_piece"
  | "park_the_bus";
  export type Game2QuestionItem = {
    id: number;
    question: string;
    timer: number; // minutes
    yard: "10" | "20" | "30";
    title: string;
    color: "red" | "blue";
    is_opened: boolean; // ✅
    options: { id: number; text: string; is_correct: boolean }[];
  };