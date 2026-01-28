// src/components/Game2/components/TeamSide.tsx
"use client";

import * as React from "react";
import { Box } from "@mui/material";
import { motion } from "framer-motion";
import type { Team, TacticKey } from "../types";
import { teamGlow } from "../utils/game2Styles";
import TacticStack from "./TacticStack";
import SelectedBigCard from "./SelectedBigCard";

const MotionBox = motion(Box);

type Props = {
  team: Team;
  picked: TacticKey | null;
  canPick: boolean;
  reveal: boolean;
  openedMap: Record<TacticKey, boolean>;
  onPick: (key: TacticKey) => void;
  onFlipDone?: () => void;
};

export default function TeamSide({ team, picked, canPick, reveal, openedMap, onPick ,onFlipDone}: Props) {
  return (
    <Box
      sx={{
        position: "relative",
        borderRadius: 3,
        overflow: "visible",
        p: { xs: 1.2, md: 1.8 },
        minHeight: 520,
      }}
    >
      {/* glow */}
      <Box
        sx={{
          position: "absolute",
          inset: -120,
          background: `radial-gradient(closest-side, ${teamGlow(team)}, rgba(0,0,0,0))`,
          filter: "blur(30px)",
          opacity: 0.35,
          pointerEvents: "none",
        }}
      />

      {!picked ? (
        <MotionBox
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          sx={{
            position: "relative",
            zIndex: 2,
            opacity: canPick ? 1 : 0.55,
            filter: canPick ? "none" : "grayscale(0.85)",
            transitionProperty: "opacity, filter",
            transitionDuration: "220ms",
            
          }}
        >
          <TacticStack team={team} disabled={!canPick} openedMap={openedMap} onPick={onPick} />
        </MotionBox>
      ) : (
        <SelectedBigCard team={team} tacticKey={picked} reveal={reveal} onFlipDone={onFlipDone}/>
      )}
    </Box>
  );
}
