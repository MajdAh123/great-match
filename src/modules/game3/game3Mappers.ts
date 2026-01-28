// src/modules/game3/game3Mappers.ts
import type { ApiGame3Data, Game3CardItem, PenaltyCardKey, Team } from "./game3Types";

const keyByTitle: Record<string, PenaltyCardKey> = {
  "Power Finisher": "power_finisher",
  "Placed Finisher": "placed_finisher",
  "Set-Piece Specialist": "set_piece_specialist",
  "One-Touch Finisher": "one_touch_finisher",
  "Ice-Cold Finisher": "ice_cold_finisher",
};

export function mapGame3ApiToCards(data: ApiGame3Data): Game3CardItem[] {
  const mapOne = (team: Team) => (q: any): Game3CardItem => ({
    id: q.id,
    team,
    label: q.title,
    key: keyByTitle[q.title] ?? "power_finisher", // fallback
    is_opened: Boolean(q.is_opened),
    question: q.question,
    timer: Number(q.timer ?? 0), // API seconds
    options: Array.isArray(q.options) ? q.options : [],
  });

  return [
    ...(data.red ?? []).map(mapOne("red")),
    ...(data.blue ?? []).map(mapOne("blue")),
  ];
}
