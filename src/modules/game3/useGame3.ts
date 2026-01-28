import * as React from "react";
import { getGame3Questions, openGame3Question } from "./game3Api";
import type { Game3CardItem } from "./game3Types";
import { loadGame3Cache, saveGame3Cache } from "./game3Cache";
import { mapGame3ApiToCards } from "./game3Mappers";

const TOKEN_KEY = "user_token";
const ROOM_KEY = "room_id";

export function useGame3() {
  const token =
    typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) ?? "" : "";

  const roomId =
    typeof window !== "undefined"
      ? Number(localStorage.getItem(ROOM_KEY) ?? "0")
      : 0;

  const [data, setData] = React.useState<Game3CardItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState("");

  // ✅ instant load from cache
  React.useEffect(() => {
    if (!roomId) return;
    const cached = loadGame3Cache(roomId);
    if (cached?.length) {
      setData(cached);
      setLoading(false);
    }
  }, [roomId]);

  // ✅ refresh from API
  const refresh = React.useCallback(async () => {
    if (!token) {
      setError("Missing token");
      setLoading(false);
      return;
    }

    try {
      setRefreshing(true);
      setError("");

      const res = await getGame3Questions(token);
      const next = mapGame3ApiToCards(res.data);

      setData(next);
      if (roomId) saveGame3Cache(roomId, next);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load game 3 questions");
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [token, roomId]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  // ✅ open question (optimistic + rollback)
  const openQuestion = React.useCallback(
    async (questionId: number) => {
      if (!token) throw new Error("Missing token");

      // optimistic
      setData((prev) => {
        const next = prev.map((q) =>
          q.id === questionId ? { ...q, is_opened: true } : q
        );
        if (roomId) saveGame3Cache(roomId, next);
        return next;
      });

      try {
        await openGame3Question(token, questionId);
      } catch (e) {
        // rollback
        setData((prev) => {
          const next = prev.map((q) =>
            q.id === questionId ? { ...q, is_opened: false } : q
          );
          if (roomId) saveGame3Cache(roomId, next);
          return next;
        });
        throw e;
      }
    },
    [token, roomId]
  );

  return { data, loading, refreshing, error, refresh, openQuestion };
}
