// src/components/Game2/components/SelectedBigCard.tsx
"use client";

import * as React from "react";
import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import type { Team, TacticKey } from "../types";
import { cardSrc, headerSrc, questionHeaderFromTactic } from "../utils/game2Helpers";
import { teamAccent, teamBorder, teamGlow } from "../utils/game2Styles";
import ImageOverlay from "@/components/UI/ImageOverlay";

const MotionBox = motion(Box);

type Props = {
  team: Team;
  tacticKey: TacticKey;
  reveal: boolean;
  onFlipDone?: () => void; 
};

export default function SelectedBigCard({ team, tacticKey, reveal,onFlipDone }: Props) {
    const src = cardSrc(team, tacticKey);
  
    return (
      <Box sx={{ display: "grid", placeItems: "center", height: 520 }}>
        <MotionBox
          layout
          initial={{ opacity: 0, scale: 0.92, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          
          sx={{ width: "min(300px, 76%)" }}
        >
          <MotionBox
            animate={{ rotateY: reveal ? 180 : 0 }}
            transition={{ duration: 0.75, ease: "easeInOut" }}
            onAnimationComplete={() => {
              if (reveal) onFlipDone?.(); // ✅ only when reveal happens
            }}
            sx={{ position: "relative", width: "100%", transformStyle: "preserve-3d" }}
          >
            {/* FRONT */}
            <Box
              sx={{
                backfaceVisibility: "hidden",
                borderRadius: 3,
                overflow: "hidden",
                border: `2px solid ${teamBorder(team)}`,
                boxShadow: `0 18px 60px rgba(0,0,0,0.35)`,
                position: "relative",
              }}
            >
              <Box component="img" src={src} alt={`${team}-${tacticKey}`} sx={{ width: "100%", height: "auto", display: "block" }} />
              <Box
                sx={{
                  position: "absolute",
                  inset: -2,
                  borderRadius: 3,
                  boxShadow: `0 0 0 3px ${teamBorder(team)}, 0 0 30px ${teamGlow(team)}`,
                  pointerEvents: "none",
                  opacity: 0.75,
                }}
              />
            </Box>
  
            {/* BACK (just a placeholder face) */}
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                transform: "rotateY(180deg)",
                backfaceVisibility: "hidden",
                borderRadius: 3,
                bgcolor: "rgba(255,255,255,0.08)",
                border: `2px solid ${teamBorder(team)}`,
              }}
            />
          </MotionBox>
        </MotionBox>
      </Box>
    );
  }