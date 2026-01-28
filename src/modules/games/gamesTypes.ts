// src/modules/games/gamesTypes.ts
export type GameStatus = "active" | "completed" | "locked";

export type GameItem = {
  id: number;
  name: string;
  status: GameStatus;
};

export type GetGamesResponse = {
  success: boolean;
  room_id: number;
  games: GameItem[];
};

// If backend returns games again (best)
export type UpdateGameStatusResponse = {
  success: boolean;
  room_id?: number;
  games?: GameItem[];
};
