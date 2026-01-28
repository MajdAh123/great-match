// // src/components/game1/questionPopUp.tsx
// import * as React from "react";
// import { ASSETS } from "@/assets/assets";
// import { Box, Typography } from "@mui/material";
// import ImageOverlay from "../UI/ImageOverlay";

// import CountdownTimer from "@/components/UI/CountdownTimer"; // ✅ reusable timer component
// import { Game1Question } from "@/modules/game1/game1Types";

// type Props = {
//   data: Game1Question;
//   open: boolean;
//   onClose: () => void;
// };

// function clampInt(n: number) {
//   if (!Number.isFinite(n)) return 0;
//   return Math.max(0, Math.floor(n));
// }

// function getCorrectAnswerText(item: Game1Question) {
//   const correct = item.options?.find((o) => o.is_correct);
//   return correct?.text ?? "No correct answer";
// }

// export default function QuestionPopUp({ data, open, onClose }: Props) {
//   // data.timer is minutes (0.59 etc). Convert to seconds.
//   const initialSeconds = React.useMemo(() => clampInt(data.timer ), [data.timer]);

//   const [answerVisible, setAnswerVisible] = React.useState(false);
//   const [answeredBeforeFinish, setAnsweredBeforeFinish] = React.useState(false);
//   const [timerFinished, setTimerFinished] = React.useState(false);

//   // reset whenever popup opens or question changes
//   React.useEffect(() => {
//     if (!open) return;
//     setAnswerVisible(false);
//     setAnsweredBeforeFinish(false);
//     setTimerFinished(false);
//   }, [open, data.id]);

//   const handleFinish = React.useCallback(() => {
//     setTimerFinished(true);
//     setAnswerVisible(true); // auto show answer when finished
//     setAnsweredBeforeFinish(false); // ensure answer turns red
//   }, []);

//   // close by ESC only if answer is visible
//   React.useEffect(() => {
//     if (!open) return;

//     const onKeyDown = (e: KeyboardEvent) => {
//       if (e.key === "Escape" && answerVisible) onClose();
//     };

//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//   }, [open, onClose, answerVisible]);

//   if (!open) return null;

//   // header image based on yard
//   const header =
//     data.yard === "10"
//       ? ASSETS.game1.questions_header_10
//       : data.yard === "20"
//       ? ASSETS.game1.questions_header_20
//       : ASSETS.game1.questions_header_30;

//   const answerText = getCorrectAnswerText(data);

//   // buttons rules
//   const canShowAnswerButton = !timerFinished && !answerVisible;
//   const showCloseButton = answerVisible;

//   // answer color rules
//   const answerColor = timerFinished
//     ? "#D32F2F" // red
//     : answeredBeforeFinish
//     ? "#2E7D32" // green
//     : "#000";

//   return (
//     <Box sx={{ position: "fixed", inset: 0, zIndex: 9999 }}>
//       {/* overlay (close only if answer is showing) */}
//       <Box
//         onClick={() => {
//           if (answerVisible) onClose();
//         }}
//         sx={{
//           position: "absolute",
//           inset: 0,
//           bgcolor: "rgba(41, 40, 40, 0.49)",
//           backdropFilter: "blur(3px)",
//         }}
//       />

//       {/* modal */}
//       <Box
//         sx={{
//           position: "relative",
//           zIndex: 1,
//           height: "100%",
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//           px: 2,
//         }}
//       >
//         <Box
//           onClick={(e) => e.stopPropagation()}
//           sx={{
//             position: "relative",
//             width: "min(720px, 92vw)",
//             height: "min(520px, 75vh)",
//             bgcolor: "#fff",
//             p: 2,
//             border: "2px solid #0092BC",
//             borderRadius: 3,
//           }}
//         >
//           {/* Header */}
//           <Box
//             sx={{
//               position: "absolute",
//               left: 0,
//               right: 0,
//               top: { md: "-70px", xs: "-40px" },
//               textAlign: "center",
//             }}
//           >
//             <ImageOverlay
//               src={header}
//               width={"80%"}
//               sx={{ mx: "auto" }}
//               imgSx={{ mx: "auto" }}
//               maxHeight={120}
//               minHeight={60}
//             >
//               <Box display="flex" width={1} height={1} alignItems="center" pt={{ md: 4, xs: 1 }}>
//                 <Box flex={3} sx={{ fontSize: { md: 13, xs: 7 }, color: "#fff" }}>
//                   {data.title}
//                 </Box>

//                 {/* ✅ reusable timer: turns red under 10s */}
//                 <Box flex={2} sx={{ display: "flex", justifyContent: "center" }}>
//                   <CountdownTimer
//                     seconds={initialSeconds}
//                     dangerAt={10}
//                     onFinish={handleFinish}
//                     normalColor="#fff"
//                     dangerColor="#D32F2F"
//                     fontSize={{ md: 22, xs: 12 }}
//                     fontWeight={700}
//                   />
//                 </Box>

//                 <Box flex={3} sx={{ fontSize: { md: 13, xs: 7 }, color: "#fff" }}>
//                   {data.yard} YARDS CARD
//                 </Box>
//               </Box>
//             </ImageOverlay>
//           </Box>

//           {/* Content */}
//           <Box
//             height="100%"
//             sx={{
//               pt: { md: 6, xs: 4 },
//               color: "#000",
//               textAlign: "center",
//               alignContent: "center",
//               alignItems: "center",
//             }}
//           >
//             <Typography sx={{ fontSize: { md: 35, xs: 22 }, mb: 3 }}>
//               {data.question}
//             </Typography>

//             {/* Answer */}
//             {answerVisible && (
//               <Typography
//                 sx={{
//                   fontSize: { md: 32, xs: 20 },
//                   mb: 3,
//                   color: answerColor,
//                   fontWeight: 800,
//                 }}
//               >
//                 {answerText}
//               </Typography>
//             )}

//             {/* Buttons */}
//             <Box display="flex" justifyContent="center" gap={2} flexWrap="wrap">
//               {/* Show Answer: only if timer not finished and answer not visible */}
//               {canShowAnswerButton && (
//                 <Box
//                   sx={{ cursor: "pointer" }}
//                   onClick={() => {
//                     setAnswerVisible(true);
//                     setAnsweredBeforeFinish(true); // ✅ green
//                   }}
//                 >
//                   <ImageOverlay src={ASSETS.buttons.showAnswer} width={"200px"} />
//                 </Box>
//               )}

//               {/* Close: only if answer is visible */}
//               {showCloseButton && (
//                 <Box sx={{ cursor: "pointer" }} onClick={onClose}>
//                   <ImageOverlay src={ASSETS.buttons.close} width={"200px"} />
//                 </Box>
//               )}
//             </Box>
//           </Box>
//         </Box>
//       </Box>
//     </Box>
//   );
// }


// src/components/game1/questionPopUp.tsx
"use client";

import * as React from "react";
import { ASSETS } from "@/assets/assets";
import { Box, Typography, IconButton } from "@mui/material";
import ImageOverlay from "../UI/ImageOverlay";
import CountdownTimer from "@/components/UI/CountdownTimer";
import { Game1Question } from "@/modules/game1/game1Types";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import { playSfx } from "@/lib/sfx";

type Props = {
  data: Game1Question;
  open: boolean;
  onClose: () => void;
};

function clampInt(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.floor(n));
}

function getCorrectAnswerText(item: Game1Question) {
  const correct = item.options?.find((o) => o.is_correct);
  return correct?.text ?? "";
}

export default function QuestionPopUp({ data, open, onClose }: Props) {
  const initialSeconds = React.useMemo(() => clampInt(data.timer), [data.timer]);

  const answerText = React.useMemo(() => getCorrectAnswerText(data), [data]);
  const hasCorrectAnswer = Boolean(answerText);

  const [answerVisible, setAnswerVisible] = React.useState(false);
  const [answeredBeforeFinish, setAnsweredBeforeFinish] = React.useState(false);
  const [timerFinished, setTimerFinished] = React.useState(false);

  // audio
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [audioPlaying, setAudioPlaying] = React.useState(false);

  // reset whenever popup opens or question changes
  React.useEffect(() => {
    if (!open) return;

    setAnswerVisible(false);
    setAnsweredBeforeFinish(false);
    setTimerFinished(false);

    // reset audio
    setAudioPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [open, data.id]);

  const handleFinish = React.useCallback(() => {
    setTimerFinished(true);

    // ✅ only auto-show answer if it exists
    if (hasCorrectAnswer) {
      setAnswerVisible(true);
      setAnsweredBeforeFinish(false); // red
    }
  }, [hasCorrectAnswer]);

  // close by ESC only if answer is visible OR no answer exists
  React.useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (answerVisible || !hasCorrectAnswer) onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, answerVisible, hasCorrectAnswer]);

  // stop audio on close
  React.useEffect(() => {
    if (!open) return;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setAudioPlaying(false);
    };
  }, [open]);

  if (!open) return null;

  const header =
    data.yard === "10"
      ? ASSETS.game1.questions_header_10
      : data.yard === "20"
      ? ASSETS.game1.questions_header_20
      : ASSETS.game1.questions_header_30;

  // ✅ Buttons rules:
  // - If no answer: show ONLY close (immediate)
  // - If answer exists:
  //   - showAnswer only when timer not finished and answer not visible
  //   - close only when answer visible OR timer finished (since answer visible at finish)
  const canShowAnswerButton = hasCorrectAnswer && !timerFinished && !answerVisible;
  const showCloseButton = !hasCorrectAnswer || answerVisible || timerFinished;

  // ✅ answer color rules
  const answerColor = timerFinished
    ? "#D32F2F" // red when time ended
    : answeredBeforeFinish
    ? "#2E7D32" // green if shown before finish
    : "#000";

  const toggleAudio = async () => {
    const a = audioRef.current;
    if (!a) return;

    try {
      if (audioPlaying) {
        a.pause();
        setAudioPlaying(false);
      } else {
        await a.play();
        setAudioPlaying(true);
      }
    } catch {
      // ignore (browser may block if not user gesture, but button click is gesture)
    }
  };

  return (
    <Box sx={{ position: "fixed", inset: 0, zIndex: 9999 }}>
      {/* overlay (close only if allowed) */}
      <Box
        onClick={() => {
          if (answerVisible || !hasCorrectAnswer) onClose();
        }}
        sx={{
          position: "absolute",
          inset: 0,
          bgcolor: "rgba(41, 40, 40, 0.49)",
          backdropFilter: "blur(3px)",
        }}
      />

      {/* modal */}
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 2,
        }}
      >
        <Box
          onClick={(e) => e.stopPropagation()}
          sx={{
            position: "relative",
            width: "min(920px, 92vw)",
            // height: "min(620px, 80vh)",
            bgcolor: "#fff",
            // my: 2,
            px:4,
            border: "2px solid #0092BC",
            borderRadius: 3,
          }}
        >
          {/* Header */}
          <Box
            sx={{
              position: "absolute",
              left: 0,
              right: 0,
              top: { md: "-70px", xs: "-40px" },
              textAlign: "center",
            }}
          >
            <ImageOverlay
              src={header}
              width={"80%"}
              sx={{ mx: "auto" }}
              imgSx={{ mx: "auto" }}
              maxHeight={120}
              minHeight={60}
            >
              <Box display="flex" width={1} height={1} alignItems="center" pt={{ md: 4, xs: 1 }}>
                <Box flex={3} sx={{ fontSize: { md: 13, xs: 7 }, color: "#fff" }}>
                  {data.title}
                </Box>

                <Box flex={2} sx={{ display: "flex", justifyContent: "center" }}>
                  <CountdownTimer
                    seconds={initialSeconds}
                    dangerAt={10}
                    onFinish={handleFinish}
                    dangerSfxSrc={ASSETS.audios.clock}
                    normalColor="#fff"
                    dangerColor="#D32F2F"
                    fontSize={{ md: 22, xs: 12 }}
                    fontWeight={700}
                  />
                </Box>

                <Box flex={3} sx={{ fontSize: { md: 13, xs: 7 }, color: "#fff" }}>
                  {data.yard} YARDS CARD
                </Box>
              </Box>
            </ImageOverlay>
          </Box>

          {/* Content */}
          <Box
            height="100%"
            sx={{
              py: { md: 9, xs: 5 },
              color: "#000",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
            }}
          >
            <Typography sx={{ fontSize: { md: 32, xs: 20 }, px: 2 }}>
              {data.question}
            </Typography>

            {/* ✅ image under question */}
            {data.image && (
              <Box
                component="img"
                src={data.image}
                alt="Question image"
                sx={{
                  width: "min(520px, 92%)",
                  maxHeight: 260,
                  objectFit: "contain",
                  borderRadius: 2,
                  border: "1px solid rgba(0,0,0,0.08)",
                }}
              />
            )}

            {/* ✅ audio under image */}
            {data.audio && (
              <Box
                sx={{
                  width: "min(520px, 92%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1.5,
                  p: 1,
                  borderRadius: 2,
                  border: "1px solid rgba(0,0,0,0.10)",
                  backgroundColor: "rgba(0,0,0,0.03)",
                }}
              >
                <audio
                  ref={audioRef}
                  src={data.audio}
                  onEnded={() => setAudioPlaying(false)}
                />
                <IconButton
                  onClick={toggleAudio}
                  sx={{
                    width: 46,
                    height: 46,
                    bgcolor: "#0092BC",
                    color: "#fff",
                    "&:hover": { bgcolor: "#007aa0" },
                  }}
                >
                  {audioPlaying ? <PauseIcon /> : <PlayArrowIcon />}
                </IconButton>
                <Typography sx={{ fontWeight: 700, color: "#111" }}>
                  {audioPlaying ? "Playing…" : "Play audio"}
                </Typography>
              </Box>
            )}

            {/* ✅ Answer */}
            {hasCorrectAnswer && answerVisible && (
              <Typography
                sx={{
                  fontSize: { md: 30, xs: 18 },
                  color: answerColor,
                  fontWeight: 900,
                  mt: 1,
                  px: 2,
                }}
              >
                {answerText}
              </Typography>
            )}

            {/* Buttons */}
            <Box display="flex" justifyContent="center" gap={2} flexWrap="wrap" mt={1}>
              {/* Show Answer */}
              {canShowAnswerButton && (
                <Box
                  sx={{ cursor: "pointer" }}
                  onClick={() => {
                    playSfx(ASSETS.audios.showAnswer, { volume: 1 });
                    setAnswerVisible(true);
                    setAnsweredBeforeFinish(true); // green
                  }}
                >
                  <ImageOverlay src={ASSETS.buttons.showAnswer} width={"200px"} />
                </Box>
              )}

              {/* Close */}
              {showCloseButton && (
                <Box
                  sx={{ cursor: "pointer" }}
                  onClick={() => {
                    // stop audio when closing
                    if (audioRef.current) {
                      audioRef.current.pause();
                      audioRef.current.currentTime = 0;
                    }
                    setAudioPlaying(false);
                    onClose();
                  }}
                >
                  <ImageOverlay src={ASSETS.buttons.close} width={"200px"} sx={{mt:4}} />
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
