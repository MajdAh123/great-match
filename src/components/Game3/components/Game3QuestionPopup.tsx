// src/components/Game3/components/Game3QuestionPopup.tsx
"use client";

import * as React from "react";
import { Box, Typography } from "@mui/material";
import CountdownTimer from "@/components/UI/CountdownTimer";
import ImageOverlay from "@/components/UI/ImageOverlay";
import { ASSETS } from "@/assets/assets";

import { penaltyCardSrc } from "../utils/game3Assets";
import { Game3CardItem, Game3Choice } from "@/modules/game3/game3Types";
import { playSfx } from "@/lib/sfx";

type Props = {
  open: boolean;
  item: Game3CardItem | null;
  onClose: () => void;
  onAnswer: (choice: Game3Choice) => void;
};

function getCorrectAnswerText(item: Game3CardItem): string {
  const correct = item.options?.find((o) => o.is_correct);
  // fallback for open-ended questions (options empty)
  return correct?.text?.trim() || "No correct answer provided";
}

export default function Game3QuestionPopup({ open, item, onClose, onAnswer }: Props) {
  const seconds = React.useMemo(() => {
    if (!item) return 0;
    return Math.floor(Math.max(0, item.timer) * 1); // your timer already in seconds
  }, [item]);

  const [finished, setFinished] = React.useState(false);

  // ✅ new: reveal state
  const [revealed, setRevealed] = React.useState(false);
  const [revealedByUser, setRevealedByUser] = React.useState(false);

  const srcCard = item ? penaltyCardSrc(item.team, item.key) : null;

  React.useEffect(() => {
    if (!open) return;
    setFinished(false);
    setRevealed(false);
    setRevealedByUser(false);
  }, [open, item?.id]);

  // ✅ if timer ends -> auto reveal (and it's "timeout")
  React.useEffect(() => {
    if (!finished) return;
    setRevealed(true);
    setRevealedByUser(false);
  }, [finished]);

  if (!open || !item) return null;

  const correctAnswer = getCorrectAnswerText(item);

  // revealed color logic:
  // - user revealed before timeout -> green
  // - timeout reveal -> red
  const answerColor = revealedByUser ? "#0B8F2F" : "#C62828";

  return (
    <Box sx={{ position: "fixed", inset: 0, zIndex: 99999 }}>
      {/* overlay */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          bgcolor: "rgba(0,0,0,0.58)",
          backdropFilter: "blur(2px)",
        }}
        onClick={onClose}
      />

      {/* panel */}
      <Box
        sx={{
          position: "relative",
          zIndex: 2,
          height: "100%",
          display: "grid",
          placeItems: "center",
          px: 2,
        }}
      >
        <Box
          onClick={(e) => e.stopPropagation()}
          sx={{
            width: "min(980px, 94vw)",
            borderRadius: 3,
            bgcolor: "rgba(255,255,255,0.97)",
            boxShadow: "0 26px 80px rgba(0,0,0,0.45)",
            border: "2px solid rgba(0,0,0,0.10)",
            position: "relative",
            pt: 6,
            pb: 3,
            px: { xs: 2, md: 4 },
            minHeight: 300,
            alignContent: "center",
          }}
        >
          {/* top header strip */}
          <Box
            sx={{
              position: "absolute",
              top: -10,
              left: 14,
              right: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <ImageOverlay
              width={"70%"}
              position="absolute"
              sx={{ top: { md: -50, xs: -20 }, left: "15%" }}
              src={
                item.team.toLowerCase() === "red"
                  ? ASSETS.game2.red.questions_header
                  : ASSETS.game2.blue.questions_header
              }
            >
              <Box
                flex={1}
                position={"relative"}
                pt={"3%"}
                fontSize={{ md: 24, xs: 15 }}
                fontWeight={"bold"}
                textAlign={"center"}
                alignContent={"center"}
                height={1}
              >
                {item.label}
              </Box>
            </ImageOverlay>

            <Box
              position={"absolute"}
              right={20}
              top={{ md: -20, xs: -5 }}
              width={"18%"}
              zIndex={20}
              height={1}
            >
              <ImageOverlay src={ASSETS.ui.timer_background} width={"100%"}>
                <Box
                  width={1}
                  height={1}
                  display="grid"
                  sx={{ pt: 0.3 }}
                  textAlign={"center"}
                  alignContent={"center"}
                >
                  <CountdownTimer
                    seconds={seconds}
                    autoStart
                    normalColor="#fff"
                    dangerColor="#ff3b30"
                    
                    dangerSfxSrc={ASSETS.audios.clock}
                    fontSize={{ md: 20, xs: 14 }}
                    fontWeight={900}
                    dangerAt={10}
                    onFinish={() => setFinished(true)}
                  />
                </Box>
              </ImageOverlay>
            </Box>
          </Box>

          {srcCard && (
            <Box position={"absolute"} left={-60} top={20} width={120} height={200}>
              <ImageOverlay src={srcCard} />
            </Box>
          )}

          <Typography
            sx={{
              fontSize: { xs: 18, md: 22 },
              textAlign: "center",
              color: "#0a0a0a",
              mb: 2,
              px: 4,
            }}
          >
            {item.question}
          </Typography>

          {/* ✅ Answer area */}
          {revealed && (
            <Typography
              sx={{
                mt: 1,
                textAlign: "center",
                fontWeight: 900,
                fontSize: { xs: 18, md: 22 },
                color: answerColor,
              }}
            >
              {correctAnswer}
            </Typography>
          )}

          {/* actions */}
          <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 3 }}>
            {/* ✅ Before reveal: Show Answer only (if timer not finished) */}
            {!revealed && !finished && (
              <ImageOverlay
                src={ASSETS.buttons.showAnswer} // <-- change if your key differs
                width={"26%"}
                onClick={() => {
                  playSfx(ASSETS.audios.showAnswer, { volume: 1 });
                  setRevealed(true);
                  setRevealedByUser(true);
                }}
              />
            )}

            {/* ✅ After reveal (by user or timer): show MISS/GOAL */}
            {revealed && (
              <>
                <ImageOverlay
                  src={ASSETS.buttons.miss}
                  width={"20%"}
                  onClick={() => onAnswer("MISS")}
                />
                <ImageOverlay
                  src={ASSETS.buttons.goal}
                  width={"20%"}
                  onClick={() => onAnswer("GOAL")}
                />
              </>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
