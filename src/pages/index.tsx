// src/pages/index.tsx
"use client";

import * as React from "react";
import { useRouter } from "next/router";
import { Box, Fade, Typography } from "@mui/material";
import ImageOverlay from "@/components/UI/ImageOverlay";
import { ASSETS } from "@/assets/assets";
// import { ASSETS } from "@/assets/assets"; // لو عندك gif بالـ assets

const VIDEO_URL =
  "https://res.cloudinary.com/medcon-dam/video/upload/v1768555387/The%20Great%20Match/ui/Commentator_2_h1wfbu.mp4";

const POSTER_URL =
  "https://res.cloudinary.com/medcon-dam/image/upload/v1768555604/The%20Great%20Match/ui/Commentator_Frame_1_00011_1_gtgtsq.jpg";

// ✅ ضع gif هنا (رابط أو ASSETS)
const LOADING_GIF =
  "https://res.cloudinary.com/medcon-dam/image/upload/vYOUR_LOADING_GIF.gif"; // <-- غيره
// OR: const LOADING_GIF = ASSETS.ui.loading_gif;

function isMobileDevice() {
  if (typeof window === "undefined") return false;

  const ua = navigator.userAgent || "";
  const isTouch = navigator.maxTouchPoints > 0;

  const byUA = /iPhone|iPad|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const byScreen = window.matchMedia?.("(max-width: 900px)").matches ?? false;

  return byUA || (isTouch && byScreen);
}

export default function StartPage() {
  const router = useRouter();
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  const [started, setStarted] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const [fadeOut, setFadeOut] = React.useState(false);

  const [blockedMobile, setBlockedMobile] = React.useState(false);

  // ✅ page loading
  const [pageLoading, setPageLoading] = React.useState(true);

  React.useEffect(() => {
    setBlockedMobile(isMobileDevice());

    // أول رندر: اعتبر الصفحة عم تحمل
    // نخفيها عندما الصورة الأساسية تخلص تحميل
    const img = new Image();
    img.src = POSTER_URL;
    img.onload = () => setPageLoading(false);
    img.onerror = () => setPageLoading(false);
  }, []);

  const start = React.useCallback(async () => {
    if (blockedMobile) return;
    if (started) return;

    setStarted(true);

    const v = videoRef.current;
    if (!v) return;

    try {
      v.currentTime = 0;
      await v.play();
      setReady(true);
    } catch (e) {
      setTimeout(async () => {
        try {
          await v.play();
          setReady(true);
        } catch {
          router.push("/login");
        }
      }, 120);
    }
  }, [router, started, blockedMobile]);

  const goLoginSmooth = React.useCallback(() => {
    setFadeOut(true);
    window.setTimeout(() => {
      router.push("/login");
    }, 420);
  }, [router]);

  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onEnded = () => goLoginSmooth();
    v.addEventListener("ended", onEnded);
    return () => v.removeEventListener("ended", onEnded);
  }, [goLoginSmooth]);

  return (
    <Box
      sx={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        bgcolor: "#000",
      }}
    >
      {/* ✅ Page loading overlay (before poster ready) */}
      {pageLoading && (
         <Box
         sx={{
           position: "fixed",
           inset: 0,
           zIndex: 99999,
           display: "grid",
           placeItems: "center",
           backgroundColor: "rgba(0,0,0,0.55)",
           backdropFilter: "blur(3px)",
         }}
       >
         <Box
           component="img"
           src={ASSETS.ui.loading_gif} // ✅ change key to your gif path
           alt="Loading..."
           sx={{ width: "24vw", minWidth: 160, maxWidth: 320, height: "auto" }}
         />
       </Box>
      )}

      {/* Poster background (clickable) */}
      <Box
        role="button"
        tabIndex={0}
        onClick={start}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") start();
        }}
        sx={{
          position: "absolute",
          inset: 0,
          cursor: blockedMobile ? "not-allowed" : started ? "default" : "pointer",
          backgroundImage: `url(${POSTER_URL})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          transform: started ? "scale(1.01)" : "scale(1)",
          transition: "transform 700ms ease",
          filter: blockedMobile ? "grayscale(1) brightness(0.75)" : "none",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 60%, rgba(0,0,0,0.08), rgba(0,0,0,0.55))",
          }}
        />
      </Box>

      {/* Video layer */}
      <Fade in={started} timeout={420}>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            opacity: fadeOut ? 0 : 1,
            transition: "opacity 420ms ease",
          }}
        >
          <video
            ref={videoRef}
            src={VIDEO_URL}
            playsInline
            preload="auto"
            muted={false}
            controls={false}
            poster={POSTER_URL}
            onPlaying={() => setReady(true)} // ✅ extra safety
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              background: "black",
            }}
          />
          <Box position={"absolute"} zIndex={999} top={20} right={20} width={200} height={70}>
            <ImageOverlay src={ASSETS.buttons.skip} onClick={goLoginSmooth} />
          </Box>
          {/* ✅ Loading GIF while video starting */}

        </Box>
      </Fade>

      {/* Mobile block overlay */}
      {blockedMobile && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 50,
            display: "grid",
            placeItems: "center",
            px: 3,
            textAlign: "center",
            backgroundColor: "rgba(0,0,0,0.65)",
            backdropFilter: "blur(6px)",
          }}
        >
          <Box
            sx={{
              width: "min(560px, 92vw)",
              borderRadius: 3,
              p: { xs: 2.5, md: 3 },
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.18)",
              boxShadow: "0 18px 60px rgba(0,0,0,0.45)",
            }}
          >
            <Typography sx={{ color: "#fff", fontWeight: 900, fontSize: { xs: 20, md: 28 }, mb: 1.2 }}>
              Please open on Desktop
            </Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.9)", fontWeight: 700, fontSize: { xs: 14, md: 16 } }}>
              This game is designed for desktop and cannot be opened on iPhone/mobile.
              <br />
              Please open it on a desktop browser.
            </Typography>
          </Box>
        </Box>
      )}
      {started && !ready && (
        <Box
          sx={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            display: "grid",
            placeItems: "center",
            backgroundColor: "rgba(0,0,0,0.55)",
            backdropFilter: "blur(3px)",
          }}
        >
          <Box
            component="img"
            src={ASSETS.ui.loading_gif} // ✅ change key to your gif path
            alt="Loading..."
            sx={{ width: "24vw", minWidth: 160, maxWidth: 320, height: "auto" }}
          />
        </Box>
      )}
      {/* fade-out curtain */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: fadeOut ? 1 : 0,
          transition: "opacity 420ms ease",
          backgroundColor: "#000",
        }}
      />
    </Box>
  );
}
