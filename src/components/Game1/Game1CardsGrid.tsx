// src/components/game1/Game1CardsGrid.tsx
import * as React from "react";
import { Box } from "@mui/material";
import { ASSETS } from "@/assets/assets";
import YardCard from "./YardCard";
import QuestionPopUp from "./questionPopUp";
import { Game1Question } from "@/modules/game1/game1Types";
import { playTimerSfxForSeconds } from "@/lib/timerSfx";
import { playSfx } from "@/lib/sfx";

type Props = {
  data: Game1Question[];
  onCardClick?: (q: Game1Question) => void;

};

const COLS = 8;
const ROWS = 6;
const TOTAL = COLS * ROWS;

export default function Game1CardsGrid({ data, onCardClick }: Props) {
  const [questionOpen, setQuestionOpen] = React.useState(false);
  const [selectedQuestion, setSelectedQuestion] = React.useState<Game1Question | null>(null);

  const cells: (Game1Question | undefined)[] = React.useMemo(() => {
    const arr: (Game1Question | undefined)[] = new Array(TOTAL).fill(undefined);
    for (let i = 0; i < Math.min(data.length, TOTAL); i++) arr[i] = data[i];
    return arr;
  }, [data]);
  const timerSfxRef = React.useRef<{ stop: () => void } | null>(null);

  const startTimerSfx = React.useCallback((seconds: number) => {
    // stop any previous one
    timerSfxRef.current?.stop();
    timerSfxRef.current = null;

    // play for the popup duration
    timerSfxRef.current = playTimerSfxForSeconds(
      ASSETS.audios.clock, // ✅ your 40 sec audio file (add it in assets)
      seconds,
      { volume: 0.9 }
    );
  }, []);

  const handleOpen =async (q: Game1Question) => {
    await playSfx(ASSETS.audios.selectCard, { volume: 0.7 });
    setSelectedQuestion(q);
    

    setQuestionOpen(true);
    // startTimerSfx(q.timer);
    onCardClick?.(q);
  };

  const handleClose = () => {
    setQuestionOpen(false);
    timerSfxRef.current?.stop();
    timerSfxRef.current = null;
    setSelectedQuestion(null);
  };

  return (
    <>
      <Box
        sx={{
          width: "min(1000px, 96vw)",
          mx: "auto",
          height:"40%",
          // maxHeight:"72vh",
          position: "relative",
          borderRadius: 2.5,
          overflow: "hidden",
        }}
      >
        <Box
          component="img"
          src={ASSETS.game1.cards_indexs}
          alt="Index"
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "fill",
            zIndex: 2,
            pointerEvents: "none",
            userSelect: "none",
          }}
        />

        <Box
          sx={{
            position: "relative",
            zIndex: 2,
            display: "grid",
            gridTemplateColumns: `repeat(${COLS}, 1fr)`,
            gap: { xs: 1.2, md: 1.6 },
            pt: { md: 5, xs: 2 },
            pl: { md: 4, xs: 1.7 },
            pr: { md: 2, xs: 1 },
            pb: { md: 2, xs: 1 },
          }}
        >
          {cells.map((item, i) => (
            <YardCard
              key={item?.id ?? `locked-${i}`}
              item={item}
              index={i}
              onClick={(q) => handleOpen(q)}
            />
          ))}
        </Box>
      </Box>

      {questionOpen && selectedQuestion && (
        <QuestionPopUp data={selectedQuestion} open={questionOpen} onClose={handleClose} />
      )}
    </>
  );
}
