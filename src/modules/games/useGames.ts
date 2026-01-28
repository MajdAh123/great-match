import * as React from "react";
import { getToken, getRoomId, setRoomId } from "@/lib/storage";
import { getGames, updateGameStatus } from "./gamesApi";
import type { GameItem } from "./gamesTypes";

const GAMES_CACHE_KEY = "games_cache_v1";

function loadGamesCache(roomId: number | null): GameItem[] {
  if (typeof window === "undefined") return [];
  if (!roomId) return [];
  try {
    const raw = localStorage.getItem(`${GAMES_CACHE_KEY}_${roomId}`);
    if (!raw) return [];
    return JSON.parse(raw) as GameItem[];
  } catch {
    return [];
  }
}

function saveGamesCache(roomId: number | null, games: GameItem[]) {
  if (typeof window === "undefined") return;
  if (!roomId) return;
  localStorage.setItem(`${GAMES_CACHE_KEY}_${roomId}`, JSON.stringify(games));
}

export function useGames() {
  const [games, setGames] = React.useState<GameItem[]>([]);
  const [loading, setLoading] = React.useState(false); // ✅ start false (no loading screen)
  const [error, setError] = React.useState("");

  // ✅ on mount: instantly show cache if exists
  React.useEffect(() => {
    const rid = getRoomId();
    const cached = loadGamesCache(rid);
    if (cached.length) setGames(cached);
  }, []);

  const refresh = React.useCallback(async () => {
    const token = getToken();
    if (!token) {
      setError("No token found. Please login again.");
      return;
    }

    try {
      setLoading(true); // background loading, UI still shows cached games
      setError("");

      const res = await getGames(token);
      setRoomId(res.room_id);

      setGames(res.games || []);
      saveGamesCache(res.room_id, res.games || []);
    } catch (e: any) {
      setError(e?.message || "Failed to load games");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    refresh(); // ✅ fetch in background
  }, [refresh]);

  // ✅ activate game (optimistic + backend)
  const activateGame = React.useCallback(async (gameId: number) => {
    const token = getToken();
    const rid = getRoomId();
    if (!token) throw new Error("Missing token");

    // optimistic update
    setGames((prev) => {
      const next = prev.map((g) => {
        if (g.status === "active") return { ...g, status: "completed" as const };
        if (g.id === gameId) return { ...g, status: "active" as const };
        return g;
      });
      saveGamesCache(rid, next);
      return next;
    });

    // backend update
    const res = await updateGameStatus(token, gameId);

    // if backend returns games array, use it
    if (res?.games?.length) {
      setGames(res.games);
      saveGamesCache(getRoomId(), res.games);
    } else {
      // otherwise refresh from backend
      await refresh();
    }
  }, [refresh]);

  return { games, loading, error, refresh, activateGame };
}
