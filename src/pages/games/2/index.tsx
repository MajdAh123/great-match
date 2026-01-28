// SecondGame.tsx
import * as React from "react";
import { ASSETS } from "@/assets/assets";
import YardIndicator from "@/components/Game1/YardIndicator";
import Game2TacticalBattle from "@/components/Game2/Game2TacticalBattle";
import { TeamsBar } from "@/components/MainGame/TeamsBar";
import BackgroundScene from "@/components/UI/BackgroundImage";
import { Box } from "@mui/material";

// ✅ scoreboard
import { useScoreboard } from "@/modules/scoreboard/useScoreboard";
import { splitTeamsByColor } from "@/modules/scoreboard/scoreboardHelpers";

export default function SecondGame() {
  // ✅ API every minute, local cache realtime
  const { teams: scoreboardTeams } = useScoreboard({ apiPollMs: 60_000 });

  const { red, blue } = React.useMemo(
    () => splitTeamsByColor(scoreboardTeams),
    [scoreboardTeams]
  );

  const redPoints = red?.total_points ?? 0;
  const bluePoints = blue?.total_points ?? 0;

  return (
    <BackgroundScene bg={ASSETS.backgrounds.game2}>
      <Box height={"100vh"} minHeight={"50vw"}>
        <TeamsBar gameTitle="TACTICAL BATTLE" />

        <Box
          display={"flex"}
          flexDirection={"row"}
          mt={9}
          px={2}
          alignContent={"flex-end"}
          alignItems={"flex-end"}
        >
          {/* ✅ RED */}
          <YardIndicator points={redPoints} isBlue={false} />

          <Game2TacticalBattle />

          {/* ✅ BLUE */}
          <YardIndicator points={bluePoints} isBlue />
        </Box>
      </Box>
    </BackgroundScene>
  );
}
