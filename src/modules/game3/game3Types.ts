// src/modules/game3/game3Types.ts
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
  key: PenaltyCardKey;      // ✅ used for assets
  label: string;            // display label (Power Finisher...)
  team: Team;

  is_opened: boolean;
  question: string;
  timer: number;            // seconds (API gives 30)
  options: { id: number; text: string; is_correct: boolean }[];
};

// ✅ API types (exact response)
export type ApiGame3Question = {
  id: number;
  question: string;
  timer: number;     // seconds
  yard: null;
  title: string;     // "Power Finisher"...
  color: "red" | "blue";
  is_opened: boolean;
  options: { id: number; text: string; is_correct: boolean }[];
};

export type ApiGame3Data = {
  red: ApiGame3Question[];
  blue: ApiGame3Question[];
};

export type GetGame3Response = {
  success: boolean;
  data: ApiGame3Data;
};

// Optional alias if you want
export type Game3Response = GetGame3Response;
