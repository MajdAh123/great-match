// src/components/Game2/Game2TacticalBattle.tsx
"use client";

import * as React from "react";
import { Box } from "@mui/material";

import type { Team, TacticKey } from "./types";
import TeamSide from "./components/TeamSide";
import Game2QuestionPopup from "./components/Game2QuestionPopup";

import { questionHeaderFromTactic } from "./utils/game2Helpers";
import { buildOpenedFromData } from "./utils/buildOpenedFromData";
import { tacticKeyFromTitle } from "./utils/tacticKeyFromTitle";
import { requestFullscreenSafe } from "@/utils/fullscreen";

import { useGame2 } from "@/modules/game2/useGame2";
import { playSfx } from "@/lib/sfx";
import { ASSETS } from "@/assets/assets";
import { playTimerSfxForSeconds } from "@/lib/timerSfx";

function getQuestionForTeamFromApi(
  team: Team,
  pick: TacticKey | null,
  data: { red: any[]; blue: any[] }
) {
  const list = team === "red" ? data.red : data.blue;

  // find by mapped tactic title
  const found = pick
    ? list.find((q) => tacticKeyFromTitle(q.title) === pick)
    : null;

  const q = found ?? list[0];

  return {
    id: q?.id ?? 0,
    question: q?.question ?? "",
    timer: q?.timer ?? 0,
    title: questionHeaderFromTactic(pick ?? "counterattack"),
  };
}

export default function Game2TacticalBattle() {
  const { data, openQuestion } = useGame2();

  const [redPick, setRedPick] = React.useState<TacticKey | null>(null);
  const [bluePick, setBluePick] = React.useState<TacticKey | null>(null);

  const [opened, setOpened] = React.useState<{
    red: Record<TacticKey, boolean>;
    blue: Record<TacticKey, boolean>;
  }>({
    red: { high_press: false, counterattack: false, tiki_taka: false, set_piece: false, park_the_bus: false },
    blue: { high_press: false, counterattack: false, tiki_taka: false, set_piece: false, park_the_bus: false },
  });

  // ✅ sync opened state from API (same helper you already wrote)
  React.useEffect(() => {
    if (!data) return;
    setOpened(buildOpenedFromData(data as any));
  }, [data]);

  const reveal = Boolean(redPick && bluePick);
  const [popupOpen, setPopupOpen] = React.useState(false);
  const redFlipDoneRef = React.useRef(false);
  const blueFlipDoneRef = React.useRef(false);
  React.useEffect(() => {
    // reset flags when a new round starts
    redFlipDoneRef.current = false;
    blueFlipDoneRef.current = false;
    setPopupOpen(false);
  }, [redPick, bluePick]); 

  const tryOpenPopup = React.useCallback(() => {
    if (!redFlipDoneRef.current || !blueFlipDoneRef.current) return;
    setPopupOpen(true);
  }, []);

  const handleRedFlipDone = React.useCallback(() => {
    redFlipDoneRef.current = true;
    tryOpenPopup();
  }, [tryOpenPopup]);

  const handleBlueFlipDone = React.useCallback(() => {
    blueFlipDoneRef.current = true;
    tryOpenPopup();
  }, [tryOpenPopup]);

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

  const pick = React.useCallback(
    async (team: Team, key: TacticKey) => {
      playSfx(ASSETS.audios.selectCard, { volume: 1 });
      if (team === "red") {
        if (redPick) return;

        // block if already opened
        if (opened.red[key]) return;

        setRedPick(key);

        // open the related question in backend (mark as opened)
        const q = (data.red ?? []).find((x: any) => tacticKeyFromTitle(x.title) === key);
        if (q?.id) {
          try {
            await openQuestion(q.id);
            // startTimerSfx(q.timer);
          } catch {}
        }
        return;
      }

      // blue
      if (!redPick) return;
      if (bluePick) return;
      if (opened.blue[key]) return;

      setBluePick(key);

      const q = (data.blue ?? []).find((x: any) => tacticKeyFromTitle(x.title) === key);
      if (q?.id) {
        try {
          await openQuestion(q.id);
        } catch {}
      }
    },
    [redPick, bluePick, opened, data, openQuestion]
  );

  // ✅ open popup when both picked
  React.useEffect(() => {
    if (!reveal) return;
    const t = window.setTimeout(() => setPopupOpen(true), 650);
    return () => window.clearTimeout(t);
  }, [reveal]);

  const handleClosePopup = async () => {
    await requestFullscreenSafe();
    setPopupOpen(false);

    setTimeout(() => {
      window.location.reload();
    }, 50);
  };

  const redQ = React.useMemo(() => getQuestionForTeamFromApi("red", redPick, data as any), [redPick, data]);
  const blueQ = React.useMemo(() => getQuestionForTeamFromApi("blue", bluePick, data as any), [bluePick, data]);

  return (
    <>
      <Box
        sx={{
          width: "min(1300px, 82vw)",
          mx: "auto",
          overflow: "visible",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 2,
            overflow: "visible",
          }}
        >
          <TeamSide
            team="red"
            picked={redPick}
            canPick={!redPick}
            reveal={reveal}
            openedMap={opened.red}
            onPick={(k) => pick("red", k)}
            onFlipDone={handleRedFlipDone}
          />

          <TeamSide
            team="blue"
            picked={bluePick}
            canPick={Boolean(redPick) && !bluePick}
            reveal={reveal}
            openedMap={opened.blue}
            onPick={(k) => pick("blue", k)}
            onFlipDone={handleRedFlipDone}
          />
        </Box>
      </Box>

      <Game2QuestionPopup
        open={popupOpen}
        onClose={handleClosePopup}
        redQ={{ id: redQ.id, question: redQ.question, timer: redQ.timer, title: redQ.title }}
        blueQ={{ id: blueQ.id, question: blueQ.question, timer: blueQ.timer, title: blueQ.title }}
      />
    </>
  );
}
