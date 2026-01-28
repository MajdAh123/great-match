// src/components/Game2/utils/game2Styles.ts
import type { Team } from "../types";

export function teamAccent(team: Team) {
  return team === "red" ? "#ff3896" : "#23a0ff";
}

export function teamGlow(team: Team) {
  return team === "red" ? "rgba(255, 56, 150, 0.55)" : "rgba(35, 160, 255, 0.55)";
}

export function teamBorder(team: Team) {
  return team === "red" ? "rgba(255, 56, 150, 0.75)" : "rgba(35, 160, 255, 0.75)";
}
