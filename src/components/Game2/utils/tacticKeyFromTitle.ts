// src/components/Game2/utils/tacticKeyFromTitle.ts
import type { TacticKey } from "../types";

export function tacticKeyFromTitle(title: string): TacticKey | null {
  const t = title.trim().toLowerCase();

  if (t === "high press" || t === "high_press") return "high_press";
  if (t === "counterattack" || t === "counter_attack") return "counterattack";
  if (t === "tiki-taka" || t === "tiki taka" || t === "tiki_taka") return "tiki_taka";
  if (t === "set piece" || t === "set-piece" || t === "set_piece") return "set_piece";
  if (t === "park the bus" || t === "park-the-bus" || t === "park_the_bus") return "park_the_bus";

  return null;
}
