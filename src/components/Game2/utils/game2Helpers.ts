// src/components/Game2/utils/game2Helpers.ts
import { ASSETS } from "@/assets/assets";
import type { Team, TacticKey, Game2QuestionItem } from "../types";

export function cardSrc(team: Team, key: TacticKey) {
  return ASSETS.game2[team][key];
}

export function headerSrc(team: Team) {
  return ASSETS.game2[team].questions_header;
}

export function questionHeaderFromTactic(t: TacticKey) {
  switch (t) {
    case "high_press":
      return "HIGH PRESS CARD";
    case "counterattack":
      return "COUNTERATTACK CARD";
    case "tiki_taka":
      return "TIKI-TAKA CARD";
    case "set_piece":
      return "SET PIECE CARD";
    case "park_the_bus":
      return "PARK THE BUS CARD";
    default:
      return "TACTIC CARD";
  }
}

export const tacticKeyFromTitle = (title: Game2QuestionItem["title"]) => {

    switch (title) {
      case "HIGH PRESS":
        return "high_press";
      case "COUNTERATTACK":
        return "counterattack";
      case "TIKI-TAKA":
        return "tiki_taka";
      case "SET PIECE":
        return "set_piece";
      case "PARK THE BUS":
        return "park_the_bus";
    }
  };