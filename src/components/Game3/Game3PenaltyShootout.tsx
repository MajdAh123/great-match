// src/components/Game3/Game3PenaltyShootout.tsx
"use client";

import * as React from "react";
import { Box } from "@mui/material";
import { motion } from "framer-motion";
import Game3ShootoutCard from "./components/Game3ShootoutCard";
import Game3QuestionPopup from "./components/Game3QuestionPopup";

import { ASSETS } from "@/assets/assets";
import { useRouter } from "next/router";
import { addGoalLocal } from "@/modules/scoreboard/scoreboardLocal";
import { useScoreboard } from "@/modules/scoreboard/useScoreboard";
import { Game3CardItem, Game3Choice } from "@/modules/game3/game3Types";
import { getRoomId, getToken } from "@/lib/storage";
import { completeGame } from "@/modules/games/gamesApi";
import ImageOverlay from "../UI/ImageOverlay";

import { playSfx } from "@/lib/sfx";
import { playTimerSfxForSeconds } from "@/lib/timerSfx";
import { loadScoreboardCache } from "@/modules/scoreboard/scoreboardCache";
import { getTeamIdByColor } from "@/modules/scoreboard/scoreboardHelpers";
import { loadGamesCache } from "@/modules/games/gamesCache";

const MotionBox = motion(Box);

type Props = {
    data: Game3CardItem[];
    onUpdate?: (next: Game3CardItem[]) => void;
    onOpenQuestion?: (questionId: number) => Promise<void>;
};

function splitTeams(list: Game3CardItem[]) {
    return {
        red: list.filter((x) => x.team === "red").slice(0, 5),
        blue: list.filter((x) => x.team === "blue").slice(0, 5),
    };
}

export default function Game3PenaltyShootout({ data, onUpdate, onOpenQuestion }: Props) {
    const [items, setItems] = React.useState<Game3CardItem[]>(data);
    const [active, setActive] = React.useState<Game3CardItem | null>(null);
    const [popupOpen, setPopupOpen] = React.useState(false);
    const [showGoal, setShowGoal] = React.useState(false);
    const [showMiss, setShowMiss] = React.useState(false);
    const { addGoal } = useScoreboard({ apiPollMs: 60_000 });
    React.useEffect(() => setItems(data), [data]);

    const { red, blue } = React.useMemo(() => splitTeams(items), [items]);

    // const openCard = (item: Game3CardItem) => {
    //     if (item.is_opened) return;
    //     setActive(item);
    //     setPopupOpen(true);
    // };
    const openCard = async (item: Game3CardItem) => {
        if (item.is_opened) return;
        setActive(item);
        setPopupOpen(true);
        // startTimerSfx(item.timer);
        try {
            await onOpenQuestion?.(item.id);
        } catch {
            console.log("Failed to open question");
            return;
        }


    };

    // const timerSfxRef = React.useRef<{ stop: () => void } | null>(null);

    // const startTimerSfx = React.useCallback((seconds: number) => {
    //     // stop any previous one
    //     timerSfxRef.current?.stop();
    //     timerSfxRef.current = null;

    //     // play for the popup duration
    //     timerSfxRef.current = playTimerSfxForSeconds(
    //         ASSETS.audios.clock, // ✅ your 40 sec audio file (add it in assets)
    //         seconds,
    //         { volume: 0.9 }
    //     );
    // }, []);


    const closePopup = () => {
        setPopupOpen(false);
        setActive(null);
        // timerSfxRef.current?.stop();
        // timerSfxRef.current = null;
    };

    // const handleAnswer = (choice: Game3Choice) => {
    //     if (choice == "GOAL") {
    //         setShowGoal(true);
    //     }
    //     const next = items.map((x) => (x.id === active?.id ? { ...x, is_opened: true } : x));
    //     setItems(next);
    //     onUpdate?.(next);
    //     closePopup();
    //     // setShowGoal(false);
    // };

    const goalTimeoutRef = React.useRef<number | null>(null);

    React.useEffect(() => {
        return () => {
            if (goalTimeoutRef.current) window.clearTimeout(goalTimeoutRef.current);
        };
    }, []);

    const handleAnswer = async (choice: Game3Choice) => {
        const current = active;
        if (!current) return;

        if (goalTimeoutRef.current) window.clearTimeout(goalTimeoutRef.current);

        if (choice === "GOAL") {
            await playSfx(ASSETS.audios.goal, { volume: 0.9 });

            setShowGoal(true);
            setShowMiss(false);
            const teamId = getTeamIdByColor(current.team); // current.team = "red" | "blue"
            if (teamId) {
                addGoalLocal(teamId);
                addGoal(teamId);
            } else {
                console.warn("No teamId found in cache for", current.team);
            }
            // addGoalLocal(teamId);
            // const teamId = current.team === "red" ? 1 : 2;
            // addGoalLocal(current.team);
            // addGoal(teamId);
            goalTimeoutRef.current = window.setTimeout(() => {
                setShowGoal(false);
                setShowMiss(false);
                goalTimeoutRef.current = null;
            }, 3000);


        } else {
            await playSfx(ASSETS.audios.missGoal, { volume: 0.9 });
            setShowGoal(false);
            setShowMiss(true);

            goalTimeoutRef.current = window.setTimeout(() => {
                setShowGoal(false);
                setShowMiss(false);
                goalTimeoutRef.current = null;
            }, 3000);
        }

        const next = items.map((x) =>
            x.id === current.id ? { ...x, is_opened: true } : x
        );

        setItems(next);
        onUpdate?.(next);
        closePopup();
    };

    const removeGIF = () => {
        setShowMiss(false);
        setShowGoal(false);
    }

    function printCachedGameIds(roomId: number) {
        if (typeof window === "undefined") return;
      
        const games = loadGamesCache(roomId);
      
        if (!games?.length) {
          console.log("❌ No cached games found for room:", roomId);
          return;
        }
      
        const ids = games.map((g) => g.id);
      
        console.log("✅ Cached games IDs:", ids);
        return ids; // optional: usef
        // ul if you want to use it
      }
    const router = useRouter();
    
    const finished = React.useMemo(() => {
        printCachedGameIds(3);
        // example: all 10 cards opened
        return items.every((x) => x.is_opened) && !popupOpen;
        // return false
    }, [items]);

    const sentCompleteRef = React.useRef(false);

    React.useEffect(() => {
        // printStoredTeamIds();
        if (!finished) return;
        if (sentCompleteRef.current) return; // ✅ only once
        sentCompleteRef.current = true;

        const run = async () => {
            try {
                const token = getToken() || localStorage.getItem("user_token") || "";
                if (token) {
                    await completeGame(token,3 ); // ✅ POST { game_id: 3 }
                }
            } catch (e) {
                // optional: log only, still navigate
                console.log("completeGame failed", e);
            } finally {
                router.push("/games"); // ✅ go to games page no matter what
            }
        };

        run();
    }, [finished, router]);

    //   ...

    // positions like your reference:
    // row1: 3 (middle higher), row2: 2
    // src/components/Game3/Game3PenaltyShootout.tsx

    const leftPosXs = [
        { top: 20, left: 0 },
        { top: 0, left: 85 },     // middle higher
        { top: 20, left: 170 },
        { top: 145, left: 40 },
        { top: 145, left: 125 },
    ];

    const leftPosMd = [
        { top: 30, left: 10 },
        { top: 0, left: 140 },
        { top: 30, left: 270 },
        { top: 200, left: 70 },
        { top: 200, left: 210 },
    ];

    // same for right
    const rightPosXs = leftPosXs;
    const rightPosMd = leftPosMd;

    return (
        <>
            <Box
                sx={{
                    width: "min(1200px, 100vw)",
                    mx: "auto",
                    position: "relative",
                    height: { xs: 520, md: 600 },
                    // overflow: "visible",
                }}
            >
                {/* ball in center */}
                <MotionBox
                    initial={{ scale: 1, opacity: 1 }}
                    animate={{
                        y: [0, -10, 0],
                        rotate: [0, 8, -8, 0],
                        scale: [1, 1.04, 1],
                    }}
                    transition={{
                        duration: 2.2,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    sx={{
                        position: "absolute",
                        left: "40%",
                        top: "70%",
                        transform: "translate(-50%, -50%)",
                        width: { xs: 60, md: "20%" },
                        height: { xs: 60, md: "20%" },
                        display: "grid",
                        placeItems: "center",
                        zIndex: 10,
                        pointerEvents: "none",
                    }}
                >
                    <Box
                        component="img"
                        src={ASSETS.icons.ball}
                        alt="Ball"
                        sx={{ width: "78%", height: "78%", objectFit: "contain" }}
                    />
                </MotionBox>


                {/* LEFT team (red) */}
                <Box
                    sx={{
                        position: "absolute",
                        left: { xs: "4%", md: "8%" },
                        top: { xs: "10%", md: "8%" },
                        width: { xs: "40%", md: "40%" },
                        height: { xs: 420, md: 500 },
                        // bgcolor: "red"
                    }}
                >
                    {red.map((item, i) => (
                        <Box key={item.id} sx={{
                            position: "absolute", top: { xs: leftPosXs[i].top, md: leftPosMd[i].top },
                            left: { xs: leftPosXs[i].left, md: leftPosMd[i].left },
                        }}>
                            <Game3ShootoutCard item={item} onClick={openCard} />
                        </Box>
                    ))}
                </Box>

                {/* RIGHT team (blue) */}
                <Box
                    sx={{
                        position: "absolute",
                        right: { xs: "4%", md: "8%" },
                        top: { xs: "10%", md: "8%" },
                        width: { xs: "40%", md: "40%" },
                        height: { xs: 420, md: 500 },
                        // bgcolor: "green"
                    }}
                >
                    {blue.map((item, i) => (
                        <Box key={item.id} sx={{
                            position: "absolute", top: { xs: rightPosXs[i].top, md: rightPosMd[i].top },
                            left: { xs: rightPosXs[i].left, md: rightPosMd[i].left },
                        }}>
                            <Game3ShootoutCard item={item} onClick={openCard} />
                        </Box>
                    ))}
                </Box>
            </Box>

            <Game3QuestionPopup open={popupOpen} item={active} onClose={closePopup} onAnswer={handleAnswer} />
            {(showGoal || showMiss) && (
                <Box
                    sx={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 9999,
                        display: "grid",
                        placeItems: "center",
                        // pointerEvents: "none",
                        backgroundColor: "rgba(0, 0, 0, 0.56)",
                        backdropFilter: "blur(3px)",
                    }}

                >
                    <Box
                        component="img"
                        src={showGoal ? ASSETS.ui.goal_gif : ASSETS.ui.miss_gif} // make sure you added it to assets.ts
                        alt="GOAL"

                        sx={{
                            // zIndex:1000,
                            // position:"absolute",
                            width: "70vw",
                            // maxWidth: 900,
                            height: "auto",
                            filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.35))",
                           
                        }}
                    />
                    {/* <Box position={"absolute"} zIndex={999} bgcolor={"red"}> */}
                   <Box position={"fixed"} width={1} height={"100vh"} textAlign={"center"} alignContent={"end"} pb={"5%"} minHeight={"50vw"}>
                   {/* <Box position={"absolute"} bottom={"10%"} bgcolor={"red"}> */}
                    <ImageOverlay src={ASSETS.buttons.close} onClick={removeGIF} width={200}  />
                    {/* </Box> */}
                   </Box>
                    {/* </Box> */}
                </Box>
            )}
        </>
    );
}
