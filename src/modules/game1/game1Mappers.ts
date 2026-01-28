import type { Game1Question, Yard } from "./game1Types";

const yardOrder: Record<Yard, number> = { "10": 0, "20": 1, "30": 2 };

export function groupGame1ByYard(list: Game1Question[] = []): Game1Question[] {
  // ✅ just sort. do NOT change is_opened.
  return [...list].sort((a, b) => {
    const ya = yardOrder[a.yard];
    const yb = yardOrder[b.yard];
    if (ya !== yb) return ya - yb;
    return a.id - b.id;
  });
}
