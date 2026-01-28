import type { TacticKey } from "../types";
import { tacticKeyFromTitle } from "./tacticKeyFromTitle";

type ApiQuestion = {
  title: string;          // "COUNTERATTACK" etc
  is_opened: boolean;
};

type ApiData = {
  red: ApiQuestion[];
  blue: ApiQuestion[];
};

function emptyOpened(): Record<TacticKey, boolean> {
  return {
    high_press: false,
    counterattack: false,
    tiki_taka: false,
    set_piece: false,
    park_the_bus: false,
  };
}

export function buildOpenedFromData(data: ApiData): {
  red: Record<TacticKey, boolean>;
  blue: Record<TacticKey, boolean>;
} {
  const red = emptyOpened();
  const blue = emptyOpened();

  data.red?.forEach((q) => {
    const key = tacticKeyFromTitle(q.title);
    if (!key) return;
    red[key] = Boolean(q.is_opened);
  });

  data.blue?.forEach((q) => {
    const key = tacticKeyFromTitle(q.title);
    if (!key) return;
    blue[key] = Boolean(q.is_opened);
  });

  return { red, blue };
}
