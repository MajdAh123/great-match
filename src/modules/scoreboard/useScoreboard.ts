import * as React from "react";
import { getToken, getRoomId } from "@/lib/storage";
import { getScoreboard, incrementPoints ,incrementGoals} from "./scoreboardApi";
import { loadScoreboardCache, saveScoreboardCache, } from "./scoreboardCache";
import type { ScoreboardTeam, IncrementPointsBody,IncrementGoalsBody } from "./scoreboardTypes";
import { addGoalLocal } from "./scoreboardLocal";

type UseScoreboardOptions = {
  enabled?: boolean;

  // ✅ server polling (API)
  apiPollMs?: number;      // default 60s

  // ✅ local polling (cache)
  localPollMs?: number;    // default 1.5s
};

function sameTeams(a: ScoreboardTeam[], b: ScoreboardTeam[]) {
  if (a === b) return true;
  if (a.length !== b.length) return false;

  // compare stable fields only
  for (let i = 0; i < a.length; i++) {
    const A = a[i], B = b[i];
    if (
      A.team_id !== B.team_id ||
      A.total_score !== B.total_score ||
      A.total_points !== B.total_points ||
      A.new_goal !== B.new_goal ||
      A.team_name !== B.team_name
    ) return false;
  }
  return true;
}

export function useScoreboard(opts: UseScoreboardOptions = {}) {
  const enabled = opts.enabled ?? true;

  const apiPollMs = opts.apiPollMs ?? 60_000;     // ✅ API every minute
  const localPollMs = opts.localPollMs ?? 1500;   // ✅ local every 1.5s

  const [teams, setTeams] = React.useState<ScoreboardTeam[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  // ✅ initial cache load
  React.useEffect(() => {
    const rid = getRoomId();
    const cached = loadScoreboardCache(rid);
    if (cached.length) setTeams(cached);
  }, []);

  // ✅ local cache polling (fast)
  React.useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      const rid = getRoomId();
      const cached = loadScoreboardCache(rid);
      if (cached.length) {
        setTeams((prev) => (sameTeams(prev, cached) ? prev : cached));
      }
    };

    // run once immediately
    tick();

    const t = setInterval(tick, localPollMs);
    return () => clearInterval(t);
  }, [enabled, localPollMs]);

  // ✅ API refresh function
  const refresh = React.useCallback(async () => {
    if (!enabled) return;

    const token = getToken();
    const rid = getRoomId();

    if (!token) {
      setError("No token. Please login again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await getScoreboard(token);
      const next = res.teams || [];

      setTeams(next);
      saveScoreboardCache(rid, next);
    } catch (e: any) {
      setError(e?.message || "Failed to load scoreboard");
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  // ✅ first API refresh
  React.useEffect(() => {
    refresh();
  }, [refresh]);

  // ✅ API polling (slow)
  React.useEffect(() => {
    if (!enabled) return;

    let t: ReturnType<typeof setInterval> | null = null;

    const stop = () => {
      if (t) clearInterval(t);
      t = null;
    };

    const start = () => {
      stop();
      t = setInterval(() => {
        if (document.visibilityState === "visible") refresh();
      }, apiPollMs);
    };

    start();

    const onVis = () => {
      if (document.visibilityState === "visible") refresh();
      start();
    };

    document.addEventListener("visibilitychange", onVis);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [enabled, apiPollMs, refresh]);

  // ✅ sync across tabs/windows instantly
  // React.useEffect(() => {
  //   const onStorage = (e: StorageEvent) => {
  //     if (!e.key) return;
  //     if (!e.key.includes("scoreboard_cache_v1_")) return;

  //     const rid = getRoomId();
  //     const cached = loadScoreboardCache(rid);
  //     if (cached.length) setTeams(cached);
  //   };

  //   window.addEventListener("storage", onStorage);
  //   return () => window.removeEventListener("storage", onStorage);
  // }, []);

  // ✅ save points + update local immediately
  const addPoints = React.useCallback(
    async (body: IncrementPointsBody) => {
      const token = getToken();
      const rid = getRoomId();
      if (!token) throw new Error("No token");

      // optimistic UI
      setTeams((prev) => {
        const map = new Map(prev.map((t) => [t.team_id, t]));
        body.teams.forEach(({ team_id, value }) => {
          const cur = map.get(team_id);
          if (!cur) return;
          map.set(team_id, { ...cur, total_points: cur.total_points + value });
        });
        const next = Array.from(map.values());
        saveScoreboardCache(rid, next);
        return next;
      });

      const res = await incrementPoints(token, body);

      if (res?.teams?.length) {
        setTeams(res.teams);
        saveScoreboardCache(rid, res.teams);
      } else {
        await refresh();
      }

      return res;
    },
    [refresh]
  );

  const addGoal = React.useCallback(
    async (teamId: number) => {
      const token = getToken();
      if (!token) throw new Error("No token");
  
      // ✅ 1) local optimistic (instant)
      addGoalLocal(teamId);
  
      // ✅ 2) api in background (slow safe)
      try {
        const res = await incrementGoals(token, { team_id: teamId });
  
        // if backend returns teams => sync cache
        if (res?.teams?.length) {
          const rid = getRoomId();
          setTeams(res.teams);
          saveScoreboardCache(rid, res.teams);
        } else {
          // optional: refresh if no teams returned
          await refresh();
        }
  
        return res;
      } catch (e) {
        // optional: if api fails, keep local and let the next refresh fix it
        console.log("incrementGoals failed", e);
        // do NOT rollback to keep UX smooth
        return null;
      }
    },
    [refresh]
  );
  

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const onStorage = (e: StorageEvent) => {
      if (!e.key) return;
      if (!e.key.includes("scoreboard_cache_v1_")) return;

      const rid = getRoomId();
      const cached = loadScoreboardCache(rid);
      setTeams(cached);
    };

    const onLocal = () => {
      const rid = getRoomId();
      const cached = loadScoreboardCache(rid);
      setTeams(cached);
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("gm:scoreboard-updated", onLocal as EventListener);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("gm:scoreboard-updated", onLocal as EventListener);
    };
  }, []);

  return { teams, loading, error, refresh, addPoints,addGoal };
}


