// // src/components/UI/CountdownTimer.tsx
// import * as React from "react";
// import { Box } from "@mui/material";
// import { useCountdown } from "@/hooks/useCountdown";

// function clampInt(n: number) {
//   if (!Number.isFinite(n)) return 0;
//   return Math.max(0, Math.floor(n));
// }

// function formatMMSS(totalSeconds: number) {
//   const s = clampInt(totalSeconds);
//   const mm = String(Math.floor(s / 60)).padStart(2, "0");
//   const ss = String(s % 60).padStart(2, "0");
//   return `${mm}:${ss}`;
// }

// type Props = {
//   seconds: number;               // pass seconds
//   autoStart?: boolean;           // default true
//   dangerAt?: number;             // default 10
//   onFinish?: () => void;

//   // style hooks
//   sx?: any;
//   normalColor?: string;          // default "#000"
//   dangerColor?: string;          // default "#D32F2F"
//   fontSize?: any;                // default responsive
//   fontWeight?: any;              // default 700
// };

// export default function CountdownTimer({
//   seconds,
//   autoStart = true,
//   dangerAt = 10,
//   onFinish,
//   sx,
//   normalColor = "#000",
//   dangerColor = "#D32F2F",
//   fontSize = { md: 22, xs: 12 },
//   fontWeight = 700,
// }: Props) {
//   const { secondsLeft, reset } = useCountdown(seconds, { autoStart, onFinish });

//   // if `seconds` prop changes, restart timer with new value
//   React.useEffect(() => {
//     reset(seconds);
//   }, [seconds, reset]);

//   const danger = secondsLeft > 0 && secondsLeft < dangerAt;

//   return (
//     <Box
//       sx={{
//         fontSize,
//         fontWeight: danger ? 800 : fontWeight,
//         color: danger ? dangerColor : normalColor,
//         ...sx,
//       }}
//     >
//       {formatMMSS(secondsLeft)}
//     </Box>
//   );
// }



// src/components/UI/CountdownTimer.tsx
import * as React from "react";
import { Box } from "@mui/material";
import { useCountdown } from "@/hooks/useCountdown";
import { playTimerSfxForSeconds } from "@/lib/timerSfx";

function clampInt(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.floor(n));
}

function formatMMSS(totalSeconds: number) {
  const s = clampInt(totalSeconds);
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

type Props = {
  seconds: number;
  autoStart?: boolean;
  dangerAt?: number;
  onFinish?: () => void;

  // ✅ new: timer audio
  dangerSfxSrc?: string | null;     // audio url
  dangerSfxVolume?: number;         // default 0.9

  sx?: any;
  normalColor?: string;
  dangerColor?: string;
  fontSize?: any;
  fontWeight?: any;
};

export default function CountdownTimer({
  seconds,
  autoStart = true,
  dangerAt = 10,
  onFinish,

  dangerSfxSrc = null,
  dangerSfxVolume = 0.9,

  sx,
  normalColor = "#000",
  dangerColor = "#D32F2F",
  fontSize = { md: 22, xs: 12 },
  fontWeight = 700,
}: Props) {
  const safeSeconds = clampInt(seconds);
  const { secondsLeft, reset } = useCountdown(safeSeconds, { autoStart, onFinish });

  React.useEffect(() => {
    reset(safeSeconds);
  }, [safeSeconds, reset]);

  const danger = secondsLeft > 0 && secondsLeft <= dangerAt;

  // ✅ play audio only when entering danger zone
  const dangerSfxRef = React.useRef<{ stop: () => void } | null>(null);
  const wasDangerRef = React.useRef(false);

  React.useEffect(() => {
    if (!dangerSfxSrc) return;

    // entered danger zone
    if (danger && !wasDangerRef.current) {
      wasDangerRef.current = true;

      // stop any previous
      dangerSfxRef.current?.stop();
      dangerSfxRef.current = playTimerSfxForSeconds(
        dangerSfxSrc,
        secondsLeft, // play only for remaining seconds
        { volume: dangerSfxVolume }
      );
      return;
    }

    // left danger zone or reached 0 => stop
    if ((!danger || secondsLeft === 0) && wasDangerRef.current) {
      wasDangerRef.current = false;
      dangerSfxRef.current?.stop();
      dangerSfxRef.current = null;
    }
  }, [danger, secondsLeft, dangerSfxSrc, dangerSfxVolume]);

  // ✅ cleanup when component unmounts (popup closes)
  React.useEffect(() => {
    return () => {
      dangerSfxRef.current?.stop();
      dangerSfxRef.current = null;
    };
  }, []);

  return (
    <Box
      sx={{
        fontSize,
        fontWeight: danger ? 800 : fontWeight,
        color: danger ? dangerColor : normalColor,
        ...sx,
      }}
    >
      {formatMMSS(secondsLeft)}
    </Box>
  );
}
