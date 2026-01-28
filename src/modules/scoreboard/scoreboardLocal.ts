import { getRoomId } from "@/lib/storage";
import { loadScoreboardCache, saveScoreboardCache } from "./scoreboardCache";
import type { ScoreboardTeam } from "./scoreboardTypes";

export function applyScoreboardPatch(
  teamId: number,
  patch: Partial<Pick<ScoreboardTeam, "total_score" | "total_points" | "new_goal">>
) {
  const rid = getRoomId();
  const cached = loadScoreboardCache(rid);
  if (!cached.length) return;

  const next = cached.map((t) => {
    if (t.team_id !== teamId) return t;
    return {
      ...t,
      ...patch,
      total_score: patch.total_score ?? t.total_score,
      total_points: patch.total_points ?? t.total_points,
      new_goal: patch.new_goal ?? t.new_goal,
    };
  });

  saveScoreboardCache(rid, next); // ✅ triggers gm:scoreboard-updated
}

export function addGoalLocal(teamId: number) {
  const rid = getRoomId();
  const cached = loadScoreboardCache(rid);
  const team = cached.find((t) => t.team_id === teamId);
  if (!team) return;

  applyScoreboardPatch(teamId, {
    total_score: team.total_score + 1,
    new_goal: true,
  });
}
