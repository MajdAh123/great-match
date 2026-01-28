// src/components/Game3/utils/game3Assets.ts
import { ASSETS } from "@/assets/assets";
import type { Team, PenaltyCardKey } from "@/modules/game3/game3Types";

export function penaltyCardSrc(team: Team, key: PenaltyCardKey): string {
  const src = ASSETS?.penalty?.[team]?.[key];
  return typeof src === "string" ? src : "";
}
