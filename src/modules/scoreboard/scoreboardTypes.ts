export type ScoreboardTeam = {
    team_id: number;
    team_name: string;
    total_score: number;
    total_points: number;
    new_goal: boolean;
  };
  
  export type GetScoreboardResponse = {
    success: boolean;
    teams: ScoreboardTeam[];
  };
  
  export type IncrementPointsBody = {
    game_id: number;
    teams: { team_id: number; value: number }[];
  };
  
  export type IncrementGoalsBody = {
    team_id: number;
    // teams: { team_id: number; value: number }[];
  };
  
  export type IncrementPointsResponse = {
    success: boolean;
    teams: ScoreboardTeam[];
  };
  