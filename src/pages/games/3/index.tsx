import * as React from "react";
import { ASSETS } from "@/assets/assets";
import BackgroundScene from "@/components/UI/BackgroundImage";
import { TeamsBar } from "@/components/MainGame/TeamsBar";
import { Box, Typography } from "@mui/material";
import Game3PenaltyShootout from "@/components/Game3/Game3PenaltyShootout";
import { useGame3 } from "@/modules/game3/useGame3";

export default function ThirdGame() {
  const { data, loading, error, openQuestion } = useGame3();

  return (
    <BackgroundScene bg={ASSETS.backgrounds.penalty}>
      <Box height="100vh" minHeight="50vw">
        <TeamsBar gameTitle="PENALTY SHOOTOUT" />

        {loading ? (
          <Box height="70vh" display="grid" textAlign="center">
            <Typography sx={{ color: "#fff", fontWeight: 900 }}>Loading...</Typography>
          </Box>
        ) : error ? (
          <Box height="70vh" display="grid" px={2} textAlign="center">
            <Typography sx={{ color: "#fff", fontWeight: 900 }}>{error}</Typography>
          </Box>
        ) : (
          <Box mt={10} px={2}>
            <Game3PenaltyShootout
              data={data}
              onOpenQuestion={openQuestion}
            />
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
