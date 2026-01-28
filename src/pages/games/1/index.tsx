import * as React from "react";
import { Box, Typography } from "@mui/material";

import { ASSETS } from "@/assets/assets";
import Game1CardsGrid from "@/components/Game1/Game1CardsGrid";
import YardIndicator from "@/components/Game1/YardIndicator";
import { TeamsBar } from "@/components/MainGame/TeamsBar";
import BackgroundScene from "@/components/UI/BackgroundImage";

import { useGame1 } from "@/modules/game1/useGame1";

// ✅ scoreboard
import { useScoreboard } from "@/modules/scoreboard/useScoreboard";
import { splitTeamsByColor } from "@/modules/scoreboard/scoreboardHelpers";

export default function FirstGame() {
  const { data, loading, error, openQuestion } = useGame1();

  // ✅ get scoreboard (API every minute, local cache realtime)
  const { teams: scoreboardTeams } = useScoreboard({ apiPollMs: 60_000 });

  const { red, blue } = React.useMemo(
    () => splitTeamsByColor(scoreboardTeams),
    [scoreboardTeams]
  );

  // ✅ use total_points for YardIndicator
  const redPoints = red?.total_points ?? 0;
  const bluePoints = blue?.total_points ?? 0;

  return (
    <BackgroundScene bg={ASSETS.backgrounds.game1}>
      <Box height="100vh" minHeight="50vw">
        <TeamsBar gameTitle="BUILDING THE ATTACK" />

        {loading ? (
          <Box height="70vh" display="grid" textAlign="center">
            <Typography sx={{ color: "#fff", fontWeight: 900 }}>Loading...</Typography>
          </Box>
        ) : error ? (
          <Box height="70vh" display="grid" px={2} textAlign="center">
            <Typography sx={{ color: "#fff", fontWeight: 900 }}>{error}</Typography>
          </Box>
        ) : (
          <Box
            display="flex"
            flexDirection="row"
            mt={9}
            px={2}
            alignContent="flex-end"
            alignItems="flex-end"
          >
            {/* ✅ RED = odd team_id */}
            <YardIndicator points={redPoints} isBlue={false} />

            <Game1CardsGrid
              data={data}
              onCardClick={async (q) => {
                if (q.is_opened) return;
                try {
                  await openQuestion(q.id);
                } catch {
                  console.log("Failed to open question");
                }
              }}
            />

            {/* ✅ BLUE = even team_id */}
            <YardIndicator points={bluePoints} isBlue />
          </Box>
        )}
         {loading && <Box
                sx={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 99999,
                  display: "grid",
                  placeItems: "center",
                  backgroundColor: "rgba(0,0,0,0.55)",
                  backdropFilter: "blur(3px)",
                }}
              >
                <Box
                  component="img"
                  src={ASSETS.ui.loading_gif} // ✅ change key to your gif path
                  alt="Loading..."
                  sx={{ width: "24vw", minWidth: 160, maxWidth: 320, height: "auto" }}
                />
              </Box>}
      </Box>
    </BackgroundScene>
  );
}
