// src/components/Game2/components/TacticCardTile.tsx
"use client";

import * as React from "react";
import { Box } from "@mui/material";
import { motion } from "framer-motion";
import type { Team, TacticKey } from "../types";
import { cardSrc } from "../utils/game2Helpers";
import { teamGlow } from "../utils/game2Styles";

const MotionBox = motion(Box);

type Props = {
  team: Team;
  tacticKey: TacticKey;
  label: string;
  disabled: boolean;
  opened: boolean;
  area: string;
  raise?: boolean; // ✅
  onPick: () => void;
};

export default function TacticCardTile({
  team,
  tacticKey,
  label,
  disabled,
  opened,
  area,
  raise = false,
  onPick,
}: Props) {
  const src = cardSrc(team, tacticKey);

  // ✅ base raise amount (ONLY for counterattack)
  const baseY = raise ? -48 : 0; // tweak: -12 / -18 / -22
  const blocked = disabled || opened;
  return (
    <MotionBox
      layout
      // ✅ IMPORTANT: use motion y as base, not CSS transform
      style={{ y: baseY }}
      onClick={() => {
        if (blocked) return;
        onPick();
      }}
      whileHover={blocked ? undefined : { y: baseY - 6, scale: 1.05 }}
      whileTap={blocked ? undefined : { y: baseY - 2, scale: 0.98 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      sx={{
        gridArea: area,
        cursor: blocked ? "not-allowed" : "pointer",
        borderRadius: 2.5,
        overflow: "hidden",
        position: "relative",
        opacity: disabled ? 0.65 : 1,
        userSelect: "none",

        // ✅ size
        height: { xs: 100, md: 200 },
        display: "flex",
        alignItems: "stretch",
      }}
    >
<Box
  component="img"
  src={src}
  alt={label}
  sx={{
    width: "100%",
    height: "100%",
    display: "block",
    objectFit: "contain",

    ...(opened
      ? {
          filter: "grayscale(1) brightness(0.55) contrast(1.1)",
          opacity: 0.95,
        }
      : {}),
  }}
/>


      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(280px 140px at 30% 10%, ${teamGlow(team)}, rgba(0,0,0,0))`,
          opacity: disabled ? 0.12 : 0.26,
          pointerEvents: "none",
        }}
      />
       {/* {opened && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            bgcolor: "rgba(0, 0, 0, 0.73)",
            zIndex: 5,
            display: "grid",
            placeItems: "center",
            pointerEvents: "none",
          }}
        />
      )} */}
    </MotionBox>
  );
}
