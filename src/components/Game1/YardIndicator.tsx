// src/components/Game1/YardIndicator.tsx
import * as React from "react";
import { Box } from "@mui/material";
import ImageOverlay from "@/components/UI/ImageOverlay";
import { ASSETS } from "@/assets/assets";
import { playTimerSfxForSeconds } from "@/lib/timerSfx";
import { playSfx } from "@/lib/sfx";

type Props = {
    points: number; // 0..120
    width?: number | string; // e.g. "6%" or 80
    maxWidth?: number | string; // e.g. "110px"
    height?: number | string; // optional, default by image
    durationMs?: number; // ball move duration
    autoResetMs?: number; // after goal, wait then reset
    onAutoReset?: () => void; // optional callback when it resets
    isBlue:boolean
};

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

export default function YardIndicator({
    points,
    width = "6vw",
    maxWidth = "110px",
    height,
    durationMs = 450,
    autoResetMs = 1200,
    onAutoReset,
    isBlue
}: Props) {
    // local visual points (so we can auto-reset without forcing parent)
    const [visualPoints, setVisualPoints] = React.useState(clamp(points, 0, 120));
    const [showGoal, setShowGoal] = React.useState(false);
 
    React.useEffect(() => {
        setVisualPoints(clamp(points, 0, 120));
    }, [points]);

    // When it reaches 120: show GOAL overlay then reset to 0
    React.useEffect(() => {
        if (visualPoints < 120) return;

        setShowGoal(true);
        playSfx(ASSETS.audios.goal, { volume: 0.9 });

        const t1 = window.setTimeout(() => {
            setShowGoal(false);
        }, autoResetMs);

        const t2 = window.setTimeout(() => {
            setVisualPoints(0);
            onAutoReset?.();
        }, autoResetMs + 150);

        return () => {
            window.clearTimeout(t1);
            window.clearTimeout(t2);
        };
    }, [visualPoints, autoResetMs, onAutoReset]);
    const TRACK_BOTTOM = 0.075; // 8.5% فوق أسفل الصورة (لرفع البداية عن START)
    const TRACK_TOP = 0.88;
    // --- Mapping points -> bottom position
    // We keep some padding so ball stays inside the "green lane"
    const MIN_PAD_PX = 10; // bottom padding
    const MAX_PAD_PX = 16; // top padding

    // We'll compute bottom using a CSS calc:
    // bottom = MIN_PAD + ratio * (100% - (MIN_PAD+MAX_PAD))
    const ratio = clamp(visualPoints / 120, 0, 1);
    const bottomPct = (TRACK_BOTTOM + ratio * (TRACK_TOP - TRACK_BOTTOM)) * 100;
    const closeGoal=()=>{
        setShowGoal(false);
    }
    return (
        <Box sx={{ position: "relative", display: "inline-block" }}>
            {/* Background indicator */}
            <ImageOverlay
                width={width}
                maxWidth={maxWidth}
                height={height}
                src={isBlue?ASSETS.game1.yard_indicator_blue: ASSETS.game1.yard_indicator_red}
                overlayPointerEvents="none"
                imgSx={{ display: "block", pointerEvents: "none", userSelect: "none" }}
                sx={{ position: "relative" }}
            >
                {/* Ball */}
                <Box
                    component="img"
                    src={ASSETS.icons.ball}
                    alt="Ball"
                    sx={{
                        position: "absolute",
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: 20,
                        height: 20,
                        zIndex: 5,
                        pointerEvents: "none",
                        userSelect: "none",
                        transition: `bottom ${durationMs}ms cubic-bezier(.22,1,.36,1)`,

                        bottom: `${bottomPct}%`,
                    }}
                />

            </ImageOverlay>

            {/* GOAL overlay */}
            {showGoal && (
                <Box
                    sx={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 9999,
                        display: "grid",
                        placeItems: "center",
                        // pointerEvents: "none",
                        backgroundColor:"rgba(0,0,0,0.35)",
                        backdropFilter:"blur(3px)"
                    }}
                >
                    <Box
                        component="img"
                        src={ASSETS.ui.goal_gif} // make sure you added it to assets.ts
                        alt="GOAL"
                        sx={{
                            width: "70vw",
                            maxWidth: 900,
                            height: "auto",
                            filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.35))",
                        }}
                    />
                    {/* <Box position={"absolute"} width={"200px"} height={"100px"} bgcolor={"red"} sx={{cursor:"pointer"}}></Box> */}
                    <ImageOverlay src={ASSETS.buttons.close} width={"200px"} sx={{mb:"10%",poiner:"Cuorser"}} onClick={closeGoal}/>
                </Box>
            )}
        </Box>
    );
}
