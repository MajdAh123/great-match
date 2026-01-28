import * as React from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { ASSETS } from "@/assets/assets";
import { GameItem } from "@/modules/games/gamesTypes";

export type GameStatus = "completed" | "active" | "locked";



type Props = {
  game: GameItem;
  onClick?: (game: GameItem) => void;
  canClick?: boolean;
  // layout control
  width?: number | string;   // e.g. 320 or "28vw"
  maxWidth?: number | string;
};

function getCardImage(name: GameItem["name"], status: GameStatus) {
  if (name === "BUILDING THE ATTACK") {
    if (status === "completed") return ASSETS.games_cards.game1_done;
    return ASSETS.games_cards.game1_active; // (no locked for game1 in your assets)
  }

  if (name === "TACTICAL BATTLE") {
    if (status === "locked") return ASSETS.games_cards.game2_locked;
    if (status === "completed") return ASSETS.games_cards.game2_done;
    return ASSETS.games_cards.game2_active;
  }

  // id === 3 (penalty)
  if (status === "locked") return ASSETS.games_cards.penalty_locked;
  if (status === "completed") return ASSETS.games_cards.penalty_done;
  return ASSETS.games_cards.penalty_active;
}



export default function GamesCard({ game, onClick,canClick, width = "min(340px, 25vw)", maxWidth="30vh", }: Props) {
  // const clickable = game.status !== "completed" && Boolean(onClick);
  const clickable = game.status !== "completed" && Boolean(onClick) && Boolean(canClick);

  const imgSrc = getCardImage(game.name, game.status);

  const handleClick = () => {
    if (!clickable) return;
    onClick?.(game);
  };

  return (
    <Box
      sx={{
        // keyframes scoped here
        "@keyframes floatIn": {
          "0%": { opacity: 0, transform: "translateY(18px) scale(0.98)" },
          "100%": { opacity: 1, transform: "translateY(0) scale(1)" },
        },
        "@keyframes activePulse": {
          "0%": { transform: "translateY(0) scale(1)" },
          "50%": { transform: "translateY(-2px) scale(1.01)" },
          "100%": { transform: "translateY(0) scale(1)" },
        },
        "@keyframes lockedWiggle": {
          "0%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-3px)" },
          "40%": { transform: "translateX(3px)" },
          "60%": { transform: "translateX(-2px)" },
          "80%": { transform: "translateX(2px)" },
          "100%": { transform: "translateX(0)" },
        },
      }}
    >
       <ButtonBase
        onClick={handleClick}
        disabled={!clickable}
        sx={{
          width,
          maxWidth,
          minWidth:"250px",
          borderRadius: 4,
          overflow: "hidden",
          position: "relative",
          display: "block",
          textAlign: "left",

          animation: "floatIn 520ms ease-out both",
          ...(game.status === "active"
            ? { animation: "floatIn 520ms ease-out both, activePulse 2200ms ease-in-out 700ms infinite" }
            : {}),

          ...(clickable
            ? {
                transition: "transform 180ms ease, filter 180ms ease",
                "&:hover": { transform: "translateY(-2px) scale(1.015)", filter: "brightness(1.03)" },
                "&:active": { transform: "translateY(0) scale(0.995)" },
              }
            : {}),

          ...(game.status === "locked"
            ? {
                cursor: canClick ? "pointer" : "not-allowed",
                filter: canClick ? "brightness(0.95)" : "grayscale(0.95) brightness(0.9)",
                "&:active": { animation: "lockedWiggle 360ms ease-in-out" },
              }
            : {}),
        }}
      >
        {/* Card image */}
        <Box
          component="img"
          src={imgSrc}
          alt={game.name}
          sx={{
            width: "100%",
            height: "auto",
            display: "block",
            pointerEvents: "none",
            userSelect: "none",
          }}
        />

        {/* Soft sheen overlay (looks premium) */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: clickable ? 0.18 : 0.08,
            background:
              "linear-gradient(120deg, rgba(255,255,255,0.0) 0%, rgba(255,255,255,0.12) 40%, rgba(255,255,255,0.0) 70%)",
            transform: "translateX(-20%)",
            transition: "transform 280ms ease, opacity 280ms ease",
            ...(clickable
              ? {
                  ".MuiButtonBase-root:hover &": {},
                }
              : {}),
          }}
        />

        {/* Status badge (optional but helpful) */}
        {/* <Box
          sx={{
            position: "absolute",
            left: 14,
            bottom: 12,
            px: 1.2,
            py: 0.4,
            borderRadius: 999,
            backdropFilter: "blur(6px)",
            backgroundColor:
              game.status === "active"
                ? "rgba(0, 146, 188, 0.75)"
                : game.status === "completed"
                ? "rgba(34, 197, 94, 0.70)"
                : "rgba(0,0,0,0.55)",
            color: "#fff",
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.6 }}>
            {game.status.toUpperCase()}
          </Typography>
        </Box> */}
      </ButtonBase>
    </Box>
  );
}
