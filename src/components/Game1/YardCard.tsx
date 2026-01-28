// src/components/game1/YardCard.tsx
import * as React from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { ASSETS } from "@/assets/assets";
import ImageOverlay from "../UI/ImageOverlay";
import { Game1Question } from "@/modules/game1/game1Types";

export type Yard = "10" | "20" | "30";
// export type QuestionItem = {
//   id: number;
//   question: string;
//   timer: number;
//   yard: Yard;
//   title: string;
//   is_opened: boolean;
//   options: { id: number; text: string; is_correct: boolean }[];
// };

type Props = {
  item?: Game1Question;            // if undefined => locked
  index: number;                  // for stagger animation
  onClick?: (item: Game1Question) => void;
  
};

function getCardSrc(item?: Game1Question) {
  if (!item) return ASSETS.game1.card_locked;
  if (item.is_opened) return ASSETS.game1.card_locked;

  if (item.yard === "10") return ASSETS.game1.card_yards_10;
  if (item.yard === "20") return ASSETS.game1.card_yard_20;
  return ASSETS.game1.card_yard_30;
}

export default function YardCard({ item, index, onClick }: Props) {
  //   const isLocked = !item || !item.is_opened;
  const src = getCardSrc(item);




  return (
    <>
      <Box
        sx={{
          "@keyframes cardIn": {
            "0%": { opacity: 0, transform: "translateY(14px) scale(0.96)" },
            "100%": { opacity: 1, transform: "translateY(0) scale(1)" },
          },

        }}
      >
        <ButtonBase
          disabled={item?.is_opened}
          onClick={() => item && !item?.is_opened && onClick?.(item)}
          sx={{
            width: "100%",
            display: "block",
            borderRadius: 2,
            overflow: "hidden",
            position: "relative",
            animation: "cardIn 420ms ease-out both",
            animationDelay: `${index * 55}ms`, // ✅ one-by-one
            transformOrigin: "center",

            ...(item?.is_opened
              ? { cursor: "not-allowed", filter: "grayscale(1) brightness(0.92)" }
              : {
                transition: "transform 160ms ease, filter 160ms ease",
                "&:hover": { transform: "translateY(-2px) scale(1.02)", filter: "brightness(1.03)" },
                "&:active": { transform: "translateY(0) scale(0.99)" },
              }),
          }}
        >
          <Box
            component="img"
            src={src}
            alt={item?.title ?? "Locked"}
            sx={{ width: "100%", height: "auto", display: "block", pointerEvents: "none" }}
          />
        </ButtonBase>

      </Box>
          {/* <Box position={"absolute"} zIndex={1111} width={"100vw"} height={"100vh"} sx={{backgroundColor: "rgba(0, 0, 0, 0.49)",}}></Box> */}
      
      {/* <Box position={"absolute"} zIndex={500000} height={"100%"} width={"100%"} bgcolor={"red"}></Box> */}
    </>
  );
}
