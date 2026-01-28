// src/components/Game2/components/Game2QuestionPopup.tsx
"use client";

import * as React from "react";
import { Box } from "@mui/material";
import type { Team } from "../types";
import { teamAccent, teamBorder } from "../utils/game2Styles";
import { headerSrc } from "../utils/game2Helpers";
import ImageOverlay from "@/components/UI/ImageOverlay";
import CountdownTimer from "@/components/UI/CountdownTimer";
import { ASSETS } from "@/assets/assets";

export type Game2Question = {
  id: number;
  question: string;
  timer: number; // minutes
  title: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  redQ: Game2Question;
  blueQ: Game2Question;
};

const MAIN_ROUND_SECONDS = 2 * 60; // ✅ 2 minutes

export default function Game2QuestionPopup({ open, onClose, redQ, blueQ }: Props) {
  const [redStarted, setRedStarted] = React.useState(false);
  const [blueStarted, setBlueStarted] = React.useState(false);

  // ✅ controls main timer mount/unmount
  const [mainActive, setMainActive] = React.useState(true);

  React.useEffect(() => {
    if (!open) return;
    setRedStarted(false);
    setBlueStarted(false);
    setMainActive(true); // ✅ reset main timer every time popup opens / question changes
  }, [open, redQ.id, blueQ.id]);

  if (!open) return null;

  // ✅ when any presentation starts -> stop/remove main timer + show close
  const presentationStarted = redStarted || blueStarted;

  const handleStartRed = () => {
    setRedStarted(true);
    setMainActive(false); // ✅ unmount main timer => stops it
  };

  const handleStartBlue = () => {
    setBlueStarted(true);
    setMainActive(false); // ✅ unmount main timer => stops it
  };

  const canClose = presentationStarted;

  return (
    <Box sx={{ position: "fixed", inset: 0, zIndex: 9999 }}>
      {/* overlay */}
      <Box
        onClick={() => {
          if (canClose) onClose();
        }}
        sx={{
          position: "absolute",
          inset: 0,
          bgcolor: "rgba(0,0,0,0.55)",
          backdropFilter: "blur(2px)",
        }}
      />

      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          height: "100%",
          display: "grid",
          placeItems: "center",
          px: 2,
        }}
      >
        <Box
          onClick={(e) => e.stopPropagation()}
          sx={{
            width: "min(1400px, 96vw)",
            borderRadius: 2.5,
            height: "100%",
            p: { xs: 1.2, md: 2 },
            position: "relative",
            overflow: "visible",
          }}
        >
          {/* ✅ TOP: main timer OR close button */}
          {mainActive && !presentationStarted ? (
            <ImageOverlay
              src={ASSETS.ui.timer_background}
              width={200}
              sx={{
                position: "absolute",
                top: { xs: 10, md: "15%" },
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 20,
              }}
            >
              <Box
                textAlign="center"
                width={1}
                height={1}
                alignContent="center"
                alignItems="center"
                sx={{ pt: 0.5 }}
              >
                <CountdownTimer
                  seconds={MAIN_ROUND_SECONDS}
                  autoStart
                  normalColor="#fff"
                  dangerColor="#ff3b30"
                  dangerSfxSrc={ASSETS.audios.clock}
                  fontSize={{ md: 18, xs: 14 }}
                  fontWeight={900}
                  dangerAt={10}
                  // optional: you can keep this or remove it
                  onFinish={() => {
                    // you can do something when main timer ends (if it ever reaches)
                  }}
                />
              </Box>
            </ImageOverlay>
          ) : (
            <Box
              onClick={onClose}
              sx={{
                position: "absolute",
                top: { xs: 10, md: "15%" },
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 30,
                cursor: "pointer",
              }}
            >
              <ImageOverlay src={ASSETS.buttons.close} width={180} />
            </Box>
          )}

          {/* panels */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: { xs: 5.5, md: 2 },
              pt: { xs: 5, md: 5 },
              height: "95%",
              alignContent: "center",
            }}
          >
            <Panel team="red" q={redQ} started={redStarted} onStart={handleStartRed} />
            <Panel team="blue" q={blueQ} started={blueStarted} onStart={handleStartBlue} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function Panel({
  team,
  q,
  started,
  onStart,
}: {
  team: Team;
  q: Game2Question;
  started: boolean;
  onStart: () => void;
}) {
  const header = headerSrc(team);
  const teamSeconds = React.useMemo(() => Math.floor(Math.max(0, q.timer) * 1), [q.timer]);

  return (
    <Box>
      <Box
        sx={{
          borderRadius: 2.5,
          bgcolor: "rgba(255,255,255,0.96)",
          border: `2px solid ${teamBorder(team)}`,
          boxShadow: "0 16px 50px rgba(0,0,0,0.25)",
          position: "relative",
          height: "100%",
          maxHeight: { xs: "25vh", md: "300px" },
          minHeight: "200px",
          overflow: "visible",
        }}
      >
        <ImageOverlay
          position="absolute"
          src={header}
          width="80%"
          sx={{
            top: -50,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 20,
            pointerEvents: "none",
          }}
        >
          <Box width={1} height={1} textAlign="center" alignContent="center" pt={"5%"}>
            {q.title}
          </Box>
        </ImageOverlay>

        <Box sx={{ p: { xs: 2, md: 2.5 }, pt: { xs: 3, md: 3.5 } }}>
          {!started ? (
            <Box
              sx={{
                fontWeight: 800,
                color: "#111",
                fontSize: { xs: 16, md: 18 },
                lineHeight: 1.35,
                textAlign: "center",
                mb: 2.2,
              }}
            >
              {q.question}
            </Box>
          ) : (
            <Box sx={{ textAlign: "center", mt: { xs: 1, md: 2 } }}>
              <CountdownTimer
                seconds={teamSeconds}
                autoStart
                normalColor={teamAccent(team)}
                dangerColor="#ff3b30"
                fontSize={{ md: 46, xs: 30 }}
                fontWeight={900}
                dangerAt={10}
              />
            </Box>
          )}
        </Box>
      </Box>

      <Box
        onClick={() => {
          if (started) return;
          onStart();
        }}
        sx={{
          px: 3,
          py: 1,
          mt: 2,
          borderRadius: 3,
          width: 0.5,
          textAlign: "center",
          mx: "auto",
          bgcolor: teamAccent(team),
          color: "#fff",
          fontWeight: 900,
          cursor: started ? "not-allowed" : "pointer",
          userSelect: "none",
          border: "3px solid #fff",
          opacity: started ? 0.65 : 1,
          "&:hover": started ? undefined : { filter: "brightness(1.06)" },
          "&:active": started ? undefined : { transform: "scale(0.98)" },
        }}
      >
        START PRESENTATION
      </Box>
    </Box>
  );
}
