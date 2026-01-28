import * as React from "react";
import { Box, ButtonBase } from "@mui/material";

type Props = {
  src: string;
  alt?: string;

  width?: number | string;
  height?: number | string;
  maxWidth?: number | string;
  minWidth?: number | string;
  maxHeight?: number | string;
  minHeight?: number | string;


  fit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  position?: string;

  children?: React.ReactNode;

  onClick?: () => void;
  disabled?: boolean;

  sx?: any;
  imgSx?: any;

  radius?: number | string;
  overlayPointerEvents?: "none" | "auto";
};

export default function ImageOverlay({
  src,
  alt = "",
  width = "100%",
  height = "auto",
  maxWidth,
  minWidth,
  minHeight,
  maxHeight,
  fit = "contain",
  position = "center",
  children,
  onClick,
  disabled,
  sx,
  imgSx,
  radius = 0,
  overlayPointerEvents = "auto",
}: Props) {
  const clickable = Boolean(onClick) && !disabled;

  const commonSx = {
    width,
    height,
    position: "relative",
    overflow: "hidden",
    borderRadius: radius,
    display: "inline-block",
    p: 0,
    textAlign: "unset",
    ...(clickable ? { cursor: "pointer" } : {}),
    ...sx,
  } as const;

  const content = (
    <>
      <Box
        component="img"
        src={src}
        alt={alt}
        sx={{
          width: "100%",
          height: "100%",
          maxHeight:maxHeight??null,
          minHeight:minHeight??null,
          maxWidth:maxWidth??null,
          minWidth:minWidth??null,
          display: "block",
          objectFit: fit,
          objectPosition: position,
          userSelect: "none",
          pointerEvents: "none",
          ...imgSx,
        }}
      />

      {children ? (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: overlayPointerEvents,
          }}
        >
          {children}
        </Box>
      ) : null}
    </>
  );

  if (clickable) {
    return (
      <ButtonBase onClick={onClick} disabled={disabled} sx={commonSx}>
        {content}
      </ButtonBase>
    );
  }

  return <Box sx={commonSx}>{content}</Box>;
}
