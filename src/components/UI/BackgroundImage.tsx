import * as React from "react";
import { Box, BoxProps, SxProps, Theme } from "@mui/material";

type Props = Omit<BoxProps, "children"> & {
  bg: string;
  overlay?: string;

  // wrapper settings
  minHeight?: string | number; // default: "50vw"
  height?: string | number;    // default: "100vh"

  contentSx?: SxProps<Theme>;
  children: React.ReactNode;
};

export default function BackgroundScene({
  bg,
  overlay,

  minHeight = "50vw",
  height = "100vh",

  sx,
  contentSx,
  children,
  ...rest
}: Props) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `url(${bg}) center/cover no-repeat`,
        ...(sx || {}),
      }}
      {...rest}
    >
      {!!overlay && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: overlay,
            zIndex: 0,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Content Wrapper */}
      <Box
        sx={{
          minHeight,
          height,
          width: "100%",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1,
          ...(contentSx || {}),
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
