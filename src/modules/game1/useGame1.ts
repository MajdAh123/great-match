import * as React from "react";
import { getGame1Questions, openGame1Question } from "./game1Api";
import type { Game1Question } from "./game1Types";
import { loadGame1Cache, saveGame1Cache } from "./game1Cache";

const TOKEN_KEY = "user_token";
const ROOM_KEY = "room_id"; // ✅ store room_id at login (you already have it)

export function useGame1() {
  const token =
    typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) ?? "" : "";

  const roomId =
    typeof window !== "undefined"
      ? Number(localStorage.getItem(ROOM_KEY) ?? "0")
      : 0;

  const [data, setData] = React.useState<Game1Question[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState("");

  // ✅ 1) instant load from cache (once)
  React.useEffect(() => {
    if (!roomId) return;
    const cached = loadGame1Cache(roomId);
    if (cached?.length) {
      setData(cached);
      setLoading(false); // ✅ don’t block UI
    }
  }, [roomId]);

  // ✅ 2) background refresh
  const refresh = React.useCallback(async () => {
    if (!token) {
      setError("Missing token");
      setLoading(false);
      return;
    }

    try {
      setRefreshing(true);
      setError("");
      const res = await getGame1Questions(token); // { success, data: [...] }
      setData(res.data);
      if (roomId) saveGame1Cache(roomId, res.data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load questions");
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [token, roomId]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  // ✅ open question (optimistic + cache)
  const openQuestion = React.useCallback(
    async (questionId: number) => {
      if (!token) return;

      setData((prev) => {
        const next = prev.map((q) =>
          q.id === questionId ? { ...q, is_opened: true } : q
        );
        if (roomId) saveGame1Cache(roomId, next);
        return next;
      });

      try {
        await openGame1Question(token, questionId);
      } catch (e) {
        // rollback
        setData((prev) => {
          const next = prev.map((q) =>
            q.id === questionId ? { ...q, is_opened: false } : q
          );
          if (roomId) saveGame1Cache(roomId, next);
          return next;
        });
        throw e;
      }
    },
    [token, roomId]
  );

  return { data, loading, refreshing, error, refresh, openQuestion };
}
