// src/components/Game3/components/Game3ShootoutCard.tsx
"use client";

import * as React from "react";
import { Box } from "@mui/material";
import { motion } from "framer-motion";
import { penaltyCardSrc } from "../utils/game3Assets";
import { Game3CardItem } from "@/modules/game3/game3Types";

const MotionBox = motion(Box);

type Props = {
  item: Game3CardItem;
  onClick: (item: Game3CardItem) => void;
};

export default function Game3ShootoutCard({ item, onClick }: Props) {
  const opened = item.is_opened;
  const src = penaltyCardSrc(item.team, item.key);

  return (
    <MotionBox
      onClick={() => {
        if (opened) return;
        onClick(item);
      }}
      whileHover={opened ? undefined : { scale: 1.05, y: -4 }}
      whileTap={opened ? undefined : { scale: 0.98 }}
      sx={{
        cursor: opened ? "not-allowed" : "pointer",
        position: "relative",
        width: { xs: 110, md: 135 },
        height: { xs: 100, md: 175 },
        userSelect: "none",
      }}
    >
      <Box
        component="img"
        src={src}
        alt={item.label}
        sx={{
          width: "100%",
          height: "100%",
          display: "block",
          objectFit: "contain",
          filter: opened ? "grayscale(1) brightness(0.78) contrast(0.95)" : "none",
          transition: "filter 160ms ease",
          // backgroundColor:"blue"
        }}
      />

      {/* highlight for opened */}
      {opened && (
        <Box
          sx={{
            position: "absolute",
            inset: -6,
            borderRadius: 3,
            boxShadow:
              "0 0 0 3px rgba(255,255,255,0.85), 0 0 28px rgba(255,215,0,0.65)",
            pointerEvents: "none",
          }}
        />
      )}
    </MotionBox>
  );
}
