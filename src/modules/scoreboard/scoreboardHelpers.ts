// import type { ScoreboardTeam } from "./scoreboardTypes";
import { getRoomId } from "@/lib/storage";
import type { ScoreboardTeam, IncrementPointsBody } from "./scoreboardTypes";
import { loadScoreboardCache } from "./scoreboardCache";

export type TeamColor = "red" | "blue";

export function teamColorFromId(teamId: number): TeamColor {
  return teamId % 2 === 1 ? "red" : "blue";
}

export function splitTeamsByColor(teams: ScoreboardTeam[]) {
  const red = teams.find((t) => teamColorFromId(t.team_id) === "red") ?? null;
  const blue = teams.find((t) => teamColorFromId(t.team_id) === "blue") ?? null;
  return { red, blue };
}

// what you want to show on bar (score/points)
export function displayScore(team: ScoreboardTeam | null | undefined) {
  return team?.total_score ?? 0;
}

export function displayName(team: ScoreboardTeam | null | undefined) {
  return team?.team_name ?? "TEAM NAME";
}

export function buildResetPointsBody(gameId: number, teams: ScoreboardTeam[]): IncrementPointsBody {
  return {
    game_id: gameId,
    teams: teams.map((t) => ({
      team_id: t.team_id,
      value: -Number(t.total_points || 0), // ✅ 50 -> -50, 0 -> 0
    })),
  };
}

// optional: local UI reset (no API)
export function resetTeamsPointsLocal(teams: ScoreboardTeam[]): ScoreboardTeam[] {
  return teams.map((t) => ({ ...t, total_points: 0 }));
}
export function getTeamIdByColor(color: TeamColor): number | null {
  const rid = getRoomId();
  const teams = loadScoreboardCache(rid);

  const team = teams.find((t) => teamColorFromId(t.team_id) === color);
  return team?.team_id ?? null;
}