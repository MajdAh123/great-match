import * as React from "react";
import { getGame2Questions, openGame2Question } from "./game2Api";
import type { Game2QuestionsPayload } from "./game2Types";
import { loadGame2Cache, saveGame2Cache } from "./game2Cache";
import { normalizeGame2Payload } from "./game2Mappers";

const TOKEN_KEY = "user_token";
const ROOM_KEY = "room_id";

export function useGame2() {
  const token =
    typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) ?? "" : "";

  const roomId =
    typeof window !== "undefined"
      ? Number(localStorage.getItem(ROOM_KEY) ?? "0")
      : 0;

  const [data, setData] = React.useState<Game2QuestionsPayload>({ red: [], blue: [] });
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState("");

  // ✅ instant cache
  React.useEffect(() => {
    if (!roomId) return;
    const cached = loadGame2Cache(roomId);
    if (cached) {
      setData(cached);
      setLoading(false);
    }
  }, [roomId]);

  const refresh = React.useCallback(async () => {
    if (!token) {
      setError("Missing token");
      setLoading(false);
      return;
    }

    try {
      setRefreshing(true);
      setError("");
      const res = await getGame2Questions(token);
      const normalized = normalizeGame2Payload(res);
      setData(normalized);
      if (roomId) saveGame2Cache(roomId, normalized);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load game 2 questions");
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [token, roomId]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  // ✅ open question optimistic (mark opened in payload)
  const openQuestion = React.useCallback(
    async (questionId: number) => {
      if (!token) return;

      setData((prev) => {
        const next = {
          red: prev.red.map((q) => (q.id === questionId ? { ...q, is_opened: true } : q)),
          blue: prev.blue.map((q) => (q.id === questionId ? { ...q, is_opened: true } : q)),
        };
        if (roomId) saveGame2Cache(roomId, next);
        return next;
      });

      try {
        await openGame2Question(token, questionId);
      } catch (e) {
        // rollback
        setData((prev) => {
          const next = {
            red: prev.red.map((q) => (q.id === questionId ? { ...q, is_opened: false } : q)),
            blue: prev.blue.map((q) => (q.id === questionId ? { ...q, is_opened: false } : q)),
          };
          if (roomId) saveGame2Cache(roomId, next);
          return next;
        });
        throw e;
      }
    },
    [token, roomId]
  );

  return { data, loading, refreshing, error, refresh, openQuestion };
}
