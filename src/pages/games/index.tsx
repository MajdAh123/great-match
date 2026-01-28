// src/pages/game.tsx
import * as React from "react";
import { useRouter } from "next/router";
import { Box, ButtonBase, Typography } from "@mui/material";

import BootLoader from "@/components/BootLoader";
import BackgroundScene from "@/components/UI/BackgroundImage";
import ImageOverlay from "@/components/UI/ImageOverlay";
import GamesCard from "@/components/MainGame/GamesCard";
import { TeamsBar } from "@/components/MainGame/TeamsBar";

import { ASSETS, PRELOAD_TIER_A, PRELOAD_TIER_B } from "@/assets/assets";
import { preloadImages } from "@/assets/preload";

import { useGames } from "@/modules/games/useGames";
import type { GameItem, GameStatus } from "@/modules/games/gamesTypes";
import { getRoomId } from "@/lib/storage";
import { loadScoreboardCache, saveScoreboardCache } from "@/modules/scoreboard/scoreboardCache";
import { buildResetPointsBody, resetTeamsPointsLocal } from "@/modules/scoreboard/scoreboardHelpers";
import { incrementPoints } from "@/modules/scoreboard/scoreboardApi";
import { getToken } from "@/lib/storage";
import { g } from "framer-motion/client";
import { color } from "framer-motion";
export default function GamePage() {
  const router = useRouter();

  const [ready, setReady] = React.useState(false);

  // ✅ from backend + cache
  const { games, loading, error, activateGame } = useGames();

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [pendingLockedIdx, setPendingLockedIdx] = React.useState<number | null>(null);

  // optional room name from localStorage
  const [roomName, setRoomName] = React.useState<string>("");

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    setRoomName(localStorage.getItem("room_name") || "");
  }, []);

  // when game is ready, keep preloading the rest in background
  React.useEffect(() => {
    if (!ready) return;
    preloadImages(PRELOAD_TIER_B);
  }, [ready]);

  if (!ready) {
    return <BootLoader urls={PRELOAD_TIER_A} onReady={() => setReady(true)} />;
  }

  // if (loading) {
  //   return 
  // }
  // {loading && (
  //   <Typography sx={{ position: "absolute", top: 10, right: 14, color: "#fff", fontWeight: 800 }}>
  //     Syncing…
  //   </Typography>
  // )}

  if (error) {
    return (
      <BackgroundScene bg={ASSETS.backgrounds.main}>
        <Box height="100vh" display="grid" px={2} textAlign="center" sx={{ placeItems: "center" }}>
          <Box>
            <Typography sx={{ color: "#fff", fontWeight: 900, mb: 2 }}>
              {error}
            </Typography>

            <ButtonBase onClick={() => router.push("/")}>
              <Typography sx={{ color: "#fff", textDecoration: "underline" }}>
                Back to login
              </Typography>
            </ButtonBase>
          </Box>
        </Box>
      </BackgroundScene>
    );
  }

  const canClickGame = (list: GameItem[], idx: number) => {
    const g = list[idx];
    if (!g) return false;

    if (g.status === "completed") return false;
    if (g.status === "active") return true;

    // locked: allow only if previous is active (your old rule)
    if (g.status === "locked") {
      const prev = list[idx - 1];
      return Boolean(prev && prev.status === "active");
    }

    return false;
  };

  const handleCardClick = async (game: GameItem, idx: number) => {
    // locked but allowed -> confirm dialog
    if (game.status === "locked" && canClickGame(games, idx)) {
      setPendingLockedIdx(idx);
      setConfirmOpen(true);
      return;
    }

    // active -> open directly
    if (game.status === "active") {
      await preloadImages(PRELOAD_TIER_A);
      await preloadImages(PRELOAD_TIER_B);
      router.push(`/games/${getNavigationGame(game.name)}`);
    }
  };

  // ✅ The "previous game" is the one before the locked game
  const prevGame =
    pendingLockedIdx != null ? games[pendingLockedIdx - 1] : null;

  const pendingGameName = prevGame?.name ?? "";

  const handleConfirmYes = async () => {
    if (pendingLockedIdx == null) return;

    const nextGame = games[pendingLockedIdx];
    if (!nextGame) return;

    const rid = getRoomId();
    const token = getToken();

    // ✅ 1) get current scoreboard from cache
    const cached = loadScoreboardCache(rid);

    // ✅ 2) update UI instantly (local)
    if (cached.length) {
      saveScoreboardCache(rid, resetTeamsPointsLocal(cached));
    }

    // ✅ 3) sync backend by sending negative deltas
    if (token && cached.length) {
      const resetBody = buildResetPointsBody(nextGame.id /* or game_id you want */, cached);

      // IMPORTANT: filter out zeros so you don't send useless entries
      resetBody.teams = resetBody.teams.filter((x) => x.value !== 0);

      if (resetBody.teams.length) {
        try {
          await incrementPoints(token, resetBody);
        } catch (e) {
          // optional: if it fails, you can refresh later from API
          console.error("Failed to reset points on backend", e);
        }
      }
    }

    // ✅ 4) now activate the next game (your existing logic)
    setConfirmOpen(false);
    setPendingLockedIdx(null);

    await activateGame(nextGame.id);
    router.push(`/games/${getNavigationGame(nextGame.name,)}`);
  };

  // const getGameNavigation=(name:string)=>{
  //   if(name.toLowerCase() == )
  // }

  const handleConfirmNo = () => {
    setConfirmOpen(false);
    setPendingLockedIdx(null);
  };

  const isFinished = games.length > 0 && games.every((g) => g.status === "completed");

  return (
    <BackgroundScene bg={ASSETS.backgrounds.main}>
      <Box height="100vh" minHeight="50vw" position="relative">
        <TeamsBar isFinish={isFinished} />

        <Box
          sx={{
            display: "flex",
            gap: { xs: 2, md: 4 },
            justifyContent: "center",
            alignItems: "center",
            flexWrap: "wrap",
            px: 2,
            pt: 1,
          }}
        >
          {games.map((g, idx) => (
            <GamesCard
              key={g.id}
              game={g}
              canClick={canClickGame(games, idx)}
              onClick={() => handleCardClick(g, idx)}
            />
          ))}
        </Box>

        {/* room name */}
        <Box
          height={70}
          width="220px"
          position="absolute"
          bottom={-20}
          left="50%"
          sx={{ transform: "translateX(-50%)" }}
        >
          <ImageOverlay
            src={ASSETS.ui.team_name}
            maxWidth="220px"
            sx={{
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color:"#fff"
            }}
          >
            <Box
              height={40}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                color:"#fff"
              }}
            >
              {roomName}
            </Box>
          </ImageOverlay>
        </Box>

        {/* title */}
        <Box width={1} position="absolute" bottom={0}>
          <ImageOverlay src={ASSETS.ui.title} width="70%" sx={{ left: "15%", bottom: 20 }} />
        </Box>
      </Box>

      {/* confirm modal */}
      {confirmOpen && (
        <Box
          position="absolute"
          zIndex={100}
          width={1}
          height={1}
          sx={{ backgroundColor: "rgba(0,0,0,0.45)", backdropFilter: "blur(3px)" }}
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Box
            width="60%"
            height="50%"
            maxHeight="550px"
            bgcolor="#fff"
            p={2}
            sx={{
              border: "3px solid #0092BC",
              borderRadius: 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
            }}
          >
            <Typography sx={{ fontSize: { md: "40px", xs: "22px" }, textAlign: "center", color: "#000", fontFamily: "unna" }}>
              Are you done playing the {pendingGameName}?
            </Typography>

            <Box display="flex" gap={3}>
              <ButtonBase onClick={handleConfirmNo} sx={{ borderRadius: 999 }}>
                <Box
                  component="img"
                  src={ASSETS.buttons.no}
                  alt="No"
                  sx={{ width: "18vw", minWidth: 140, maxWidth: 220, height: "auto", pointerEvents: "none" }}
                />
              </ButtonBase>

              <ButtonBase onClick={handleConfirmYes} sx={{ borderRadius: 999 }}>
                <Box
                  component="img"
                  src={ASSETS.buttons.yes}
                  alt="Yes"
                  sx={{ width: "18vw", minWidth: 140, maxWidth: 220, height: "auto", pointerEvents: "none" }}
                />
              </ButtonBase>
            </Box>
          </Box>
        </Box>
      )}
      {loading && <Box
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
      </Box>}
    </BackgroundScene>
  );
}

function getNavigationGame(name: GameItem["name"]) {
  if (name === "BUILDING THE ATTACK") {
   
    return 1; // (no locked for game1 in your assets)
  }

  if (name === "TACTICAL BATTLE") {
    
    return 2;
  }

  // id === 3 (penalty)
  // if (status === "locked") return ASSETS.games_cards.penalty_locked;
  // if (status === "completed") return ASSETS.games_cards.penalty_done;
  return 3;
}