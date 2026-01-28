import React from "react";
import { Box, Typography } from "@mui/material";
import ImageOverlay from "@/components/UI/ImageOverlay";
import { ASSETS } from "@/assets/assets";
import { useRouter } from "next/router";

import LeaderboardPopup from "../LeaderBoard";
import { useScoreboard } from "@/modules/scoreboard/useScoreboard";
import { splitTeamsByColor, displayName, displayScore } from "@/modules/scoreboard/scoreboardHelpers";

type TeamsBarProps = {
  gameTitle?: string;
  isFinish?: boolean;
};

export function TeamsBar({ gameTitle, isFinish = false }: TeamsBarProps) {
  const [Leaderboard, setLeaderOpen] = React.useState(false);
  const [showResult, setShowResult] = React.useState(false);

  const router = useRouter();

  // ✅ live teams from API/cache
  const { teams } = useScoreboard({ apiPollMs: 60_000 });
  ;

  const { red, blue } = React.useMemo(() => splitTeamsByColor(teams), [teams]);

  const leftTeam = red;   // left side = red (odd id)
  const rightTeam = blue; // right side = blue (even id)

  return (
    <>
      <Box
        sx={{
          width: "100vw",
          height: 120,
          px: "2%",
          display: "flex",
          alignItems: "center",
          position: "relative",
        }}
      >
        {/* Left icon */}
        {isFinish ? (
          <Box sx={{ width: "10%", minWidth: 44, display: "flex", justifyContent: "flex-start" }}>
            <ImageOverlay
              src={ASSETS.buttons.finish}
              width="100%"
              onClick={() => {
                setShowResult(true);
              }}
            />
          </Box>

        ) : (
          <Box sx={{ width: "5%", minWidth: 44, display: "flex", justifyContent: "flex-start" }}>
            <ImageOverlay
              src={ASSETS.icons.home}
              width="100%"
              onClick={() => router.replace("/games")}
            />
          </Box>

        )}

        {gameTitle && (
          <Box
            position="absolute"
            sx={{
              left: "50%",
              transform: "translateX(-50%)",
              top: 60,
              borderRadius: 5,
              background: `url(${ASSETS.ui.game_title}) center/cover no-repeat`,
              display: "flex",
              justifyContent: "center",
              alignItems: "flex-end",
              textAlign: "end",
              px: 2,
              pb: 1.2,
              fontSize: 20,
            }}
            width="60%"
            maxWidth={400}
            height={100}
            mx="auto"
          >
            {gameTitle}
          </Box>
        )}

        <Box
          sx={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            width: "80%",
            maxWidth: 700,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <ImageOverlay
            src={ASSETS.ui.scoreBar}
            alt="Score Bar"
            width="100%"
            maxWidth={700}
            imgSx={{ pointerEvents: "none" }}
            sx={{ pointerEvents: "none" }}
            overlayPointerEvents="none"
          >
            <Box
              sx={{
                position: "absolute",
                display: "flex",
                alignItems: { md: "center", xs: "flex-end" },
                justifyContent: "space-between",
                width: "100%",
                bottom: "15%",
                height: 40,
                px: { xs: 2, md: "2%" },
              }}
            >
              {/* LEFT (RED) */}
              <Box display="flex" flex={2} justifyContent="space-between" alignItems="center">
                <Typography sx={{ color: "#000", fontWeight: 800, letterSpacing: 1, fontSize: { md: 25, sm: 20, xs: 16 } }}>
                  {displayScore(leftTeam)}
                </Typography>
                <Box width="3%" />
                <Typography sx={{ color: "#fff", fontWeight: 800, letterSpacing: 1, fontSize: { md: 16, sm: 12, xs: 10 } }}>
                  {displayName(leftTeam)}
                </Typography>
              </Box>

              <Box flex={3} />

              {/* RIGHT (BLUE) */}
              <Box display="flex" flex={2} justifyContent="space-between" alignItems="center">
                <Typography sx={{ color: "#fff", fontWeight: 800, letterSpacing: 1, fontSize: { md: 16, sm: 12, xs: 10 } }}>
                  {displayName(rightTeam)}
                </Typography>
                <Box width="3%" />
                <Typography sx={{ color: "#000", fontWeight: 800, letterSpacing: 1, fontSize: { md: 25, sm: 20, xs: 16 } }}>
                  {displayScore(rightTeam)}
                </Typography>
              </Box>
            </Box>
          </ImageOverlay>
        </Box>

        {/* Right icon */}
        <Box sx={{ marginLeft: "auto", width: "5%", minWidth: 44, display: "flex", justifyContent: "flex-end" }}>
          <ImageOverlay
            src={ASSETS.icons.leaderboard}
            width="100%"
            onClick={() => setLeaderOpen(true)}
          />
        </Box>

        {Leaderboard && (
          <LeaderboardPopup
            open={Leaderboard}
            onClose={() => setLeaderOpen(false)}

          />
        )}
      </Box>

      {/* if finish overlay unchanged */}
      {showResult && (
        <Box
          position={"absolute"}
          top={0}
          zIndex={200}
          width={1}
          height={"100vh"}
          minHeight={"50vw"}
          sx={{ backgroundColor: "rgba(0, 0, 0, 0.74)", backdropFilter: "blur(3px)" }}
          textAlign={"center"}
        >
          {/* ... keep your finish UI exactly the same ... */}
          {gameTitle && (
            <Box
              position="absolute"
              sx={{
                left: "50%",
                transform: "translateX(-50%)",
                top: 60,
                borderRadius: 5,
                background: `url(${ASSETS.ui.game_title}) center/cover no-repeat`,
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-end",
                textAlign: "end",
                px: 2,
                pb: 1.2,
                fontSize: 20,
              }}
              width="60%"
              maxWidth={400}
              height={100}
              mx="auto"
            >
              {gameTitle}
            </Box>
          )}

          <Box
            sx={{
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
              width: "80%",
              maxWidth: 700,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <ImageOverlay
              src={ASSETS.ui.scoreBar}
              alt="Score Bar"
              width="100%"
              maxWidth={700}
              imgSx={{ pointerEvents: "none" }}
              sx={{ pointerEvents: "none" }}
              overlayPointerEvents="none"
            >
              <Box
                sx={{
                  position: "absolute",
                  display: "flex",
                  alignItems: { md: "center", xs: "flex-end" },
                  justifyContent: "space-between",
                  width: "100%",
                  bottom: "15%",
                  height: 40,
                  px: { xs: 2, md: "2%" },
                }}
              >
                {/* LEFT (RED) */}
                <Box display="flex" flex={2} justifyContent="space-between" alignItems="center">
                  <Typography sx={{ color: "#000", fontWeight: 800, letterSpacing: 1, fontSize: { md: 25, sm: 20, xs: 16 } }}>
                    {displayScore(leftTeam)}
                  </Typography>
                  <Box width="3%" />
                  <Typography sx={{ color: "#fff", fontWeight: 800, letterSpacing: 1, fontSize: { md: 16, sm: 12, xs: 10 } }}>
                    {displayName(leftTeam)}
                  </Typography>
                </Box>

                <Box flex={3} />

                {/* RIGHT (BLUE) */}
                <Box display="flex" flex={2} justifyContent="space-between" alignItems="center">
                  <Typography sx={{ color: "#fff", fontWeight: 800, letterSpacing: 1, fontSize: { md: 16, sm: 12, xs: 10 } }}>
                    {displayName(rightTeam)}
                  </Typography>
                  <Box width="3%" />
                  <Typography sx={{ color: "#000", fontWeight: 800, letterSpacing: 1, fontSize: { md: 25, sm: 20, xs: 16 } }}>
                    {displayScore(rightTeam)}
                  </Typography>
                </Box>
              </Box>
            </ImageOverlay>
          </Box>
          <ImageOverlay width={0.9} height={1} minHeight={"50vw"} src={red?.total_score! > blue?.total_score! ? ASSETS.ui.victory_red : ASSETS.ui.victory_blue}


            children={
              <Box width={1} height={1} minHeight={"50vw"} alignContent={"end"} pb={{ md: "10%", xs: "20%" }} pl={"5%"} >
                <Box width={"40%"} sx={{ backgroundImage: `url(${ASSETS.ui.team_name})`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "contain" }} textAlign={"center"} alignContent={"center"} height={100} fontSize={{ md: 30, xs: 10 }} fontWeight={"bold"} color={"#fff"}>
                  {red?.total_score! > blue?.total_score! ? red?.team_name : blue?.team_name}

                </Box>
              </Box>
            } />
        </Box>
      )}
    </>
  );
}
