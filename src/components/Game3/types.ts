// src/components/Game3/types.ts
export type Team = "red" | "blue";

export type Game3Choice = "MISS" | "GOAL";

export type PenaltyCardKey =
  | "power_finisher"
  | "placed_finisher"
  | "set_piece_specialist"
  | "one_touch_finisher"
  | "ice_cold_finisher";

export type Game3CardItem = {
  id: number;
  key: PenaltyCardKey;
  label: string;
  team: Team;

  is_opened: boolean;

  question: string;
  timer: number; // minutes (0.59)
  options?: { id: number; text: string; is_correct: boolean }[];
};
