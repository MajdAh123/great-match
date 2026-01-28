// src/components/Game2/utils/game2Tactics.ts
import type { TacticKey } from "../types";

export const TACTICS: { key: TacticKey; label: string }[] = [
  { key: "high_press", label: "HIGH PRESS" },
  { key: "counterattack", label: "COUNTERATTACK" },
  { key: "tiki_taka", label: "TIKI-TAKA" },
  { key: "set_piece", label: "SET PIECE" },
  { key: "park_the_bus", label: "PARK THE BUS" },
];

// 3 on top, 2 bottom centered (like your image)
export const STACK_AREA = {
    high_press: "a",
    counterattack: "b",
    tiki_taka: "c",
    set_piece: "d",
    park_the_bus: "e",
  } as const;