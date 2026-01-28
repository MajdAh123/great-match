"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Box, IconButton, Modal, Typography, Button, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import CloseIcon from "@mui/icons-material/Close";

import { getRoomId } from "@/lib/storage";
import {
  loadScoreboardCache,
  saveScoreboardCache,
} from "@/modules/scoreboard/scoreboardCache";
import type { ScoreboardTeam } from "@/modules/scoreboard/scoreboardTypes";

type Team = {
  team_id: number;
  name: string;
  score: number;
  yards: number;
};

interface Props {
  open: boolean;
  onClose: () => void;
}

const SCOREBOARD_URL = "https://the-great-match.medcon.ae/backend/api/scoreboard";
const INCREMENT_URL = "https://the-great-match.medcon.ae/backend/api/increment-points";

function toUiTeams(apiTeams: any[]): Team[] {
  return apiTeams.map((t: any) => ({
    team_id: Number(t.team_id),
    name: String(t.team_name ?? ""),
    score: Number(t.total_score ?? 0),
    yards: Number(t.total_points ?? 0),
  }));
}

function toCacheTeams(uiTeams: Team[]): ScoreboardTeam[] {
  return uiTeams.map((t) => ({
    team_id: t.team_id,
    team_name: t.name,
    total_score: t.score,
    total_points: t.yards,
    new_goal: false,
  }));
}

function fromCacheTeams(cacheTeams: ScoreboardTeam[]): Team[] {
  return cacheTeams.map((t) => ({
    team_id: t.team_id,
    name: t.team_name,
    score: t.total_score,
    yards: t.total_points,
  }));
}

export default function LeaderboardPopup({ open, onClose }: Props) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("user_token") ?? "" : "";

  // ✅ always read roomId inside effects/callbacks (in case it changes)
  const getRid = () => (typeof window === "undefined" ? null : getRoomId());

  // ✅ instant from cache
  const [teams, setTeams] = useState<Team[]>(() => {
    if (typeof window === "undefined") return [];
    const rid = getRoomId();
    const cached = loadScoreboardCache(rid);
    return fromCacheTeams(cached);
  });

  const [adjustments, setAdjustments] = useState<Record<number, number>>({});
  const lastStableTeamsRef = useRef<Team[]>(teams);

  const circleButtonSx = useMemo(
    () => ({
      width: 28,
      height: 28,
      bgcolor: "#fff",
      borderRadius: "50%",
      boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
      "&:hover": { bgcolor: "#f2f2f2" },
    }),
    []
  );

  const initAdjustments = (list: Team[]) => {
    const init: Record<number, number> = {};
    list.forEach((t) => (init[t.team_id] = 0));
    setAdjustments(init);
  };

  // ✅ on open: re-read cache immediately (same tab realtime feel)
  useEffect(() => {
    if (!open) return;

    const rid = getRid();
    const cached = loadScoreboardCache(rid);
    const ui = fromCacheTeams(cached);

    if (ui.length) {
      setTeams(ui);
      initAdjustments(ui);
      lastStableTeamsRef.current = ui;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // ✅ background fetch on open (optional)
  useEffect(() => {
    if (!open) return;
    if (!token) return;

    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch(SCOREBOARD_URL, {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
          signal: controller.signal,
        });

        const json = await res.json().catch(() => null);

        if (json?.success && Array.isArray(json?.teams)) {
          const fresh = toUiTeams(json.teams);

          setTeams(fresh);
          // initAdjustments(fresh);
          lastStableTeamsRef.current = fresh;

          const rid = getRid();
          saveScoreboardCache(rid, toCacheTeams(fresh)); // ✅ updates same tab event too
        }
      } catch (e: any) {
        if (e?.name !== "AbortError") console.error("Scoreboard fetch error:", e);
      }
    })();

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, token]);

  const updateAdjustment = (teamId: number, delta: number) => {
    setAdjustments((prev) => ({
      ...prev,
      [teamId]: (prev[teamId] ?? 0) + delta,
    }));
  };

  const isEdited = useMemo(
    () => Object.values(adjustments).some((v) => v !== 0),
    [adjustments]
  );

  const getRemainingYards = (team: Team) =>
    team.yards + (adjustments[team.team_id] ?? 0);

  const canMinus = (team: Team) => getRemainingYards(team) >= 10;

  const handleSave = async () => {
    if (!isEdited) return;

    const before = teams;
    lastStableTeamsRef.current = before;

    const optimistic: Team[] = teams.map((t) => ({
      ...t,
      yards: t.yards + (adjustments[t.team_id] ?? 0),
    }));

    // ✅ update UI + cache immediately (realtime)
    setTeams(optimistic);
    initAdjustments(optimistic);

    const rid = getRid();
    saveScoreboardCache(rid, toCacheTeams(optimistic));

    // close fast
    onClose();

    // ✅ post in background
    try {
      const payload = {
        game_id: 1,
        teams: optimistic.map((t) => ({
          team_id: t.team_id,
          value: adjustments[t.team_id] ?? 0,
        })),
      };

      const res = await fetch(INCREMENT_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => null);

      if (json?.success && Array.isArray(json?.teams)) {
        const synced = toUiTeams(json.teams);

        setTeams(synced);
        const rid2 = getRid();
        saveScoreboardCache(rid2, toCacheTeams(synced));
        lastStableTeamsRef.current = synced;
      }
    } catch (e) {
      // rollback silently
      console.error("Save error:", e);

      setTeams(before);
      const rid3 = getRid();
      saveScoreboardCache(rid3, toCacheTeams(before));
      initAdjustments(before);
    }
  };

  const safeTeams =
    teams.length === 2
      ? teams
      : [
          { team_id: 1, name: "...", score: 0, yards: 0 },
          { team_id: 2, name: "...", score: 0, yards: 0 },
        ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      BackdropProps={{
        sx: { backgroundColor: "rgba(0, 0, 0, 0.53)", backdropFilter: "blur(4px)" },
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "92vw", sm: 700 },
          maxHeight: { xs: "90vh", sm: 440, md: "100vh" },
          borderRadius: 4,
          py: { xs: 2, sm: 3, md: 4 },
          border: "3px solid #bebefe",
          background: "linear-gradient(180deg, rgb(26, 37, 53), rgb(14, 22, 36))",
        }}
      >
        <>
          {/* header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              mb: 3,
              px: { xs: 2, sm: 3 },
            }}
          >
            <Box
              sx={{
                flex: 1,
                py: 1.4,
                borderRadius: 3,
                textAlign: "center",
                color: "#fff",
                fontWeight: 700,
                fontSize: 18,
                backgroundImage:
                  "url('https://res.cloudinary.com/medcon-dam/image/upload/v1768380326/The%20Great%20Match/leaderboard/Team_1_umiyp9.png')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                boxShadow: "inset 0 0 0 1000px rgba(0,0,0,0.35)",
              }}
            >
              {safeTeams[0].name}
            </Box>

            <Box
              sx={{
                width: 60,
                height: 60,
                backgroundImage:
                  "url('https://res.cloudinary.com/medcon-dam/image/upload/v1768380463/The%20Great%20Match/leaderboard/novo-logo_dkjbjn.png')",
                backgroundSize: "contain",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center",
                flexShrink: 0,
              }}
            />

            <Box
              sx={{
                position: "relative",
                flex: 1,
                py: 1.4,
                borderRadius: 3,
                textAlign: "center",
                color: "#fff",
                fontWeight: 700,
                fontSize: 18,
                backgroundImage:
                  "url('https://res.cloudinary.com/medcon-dam/image/upload/v1768380326/The%20Great%20Match/leaderboard/Team_2_iffvv4.png')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                boxShadow: "inset 0 0 0 1000px rgba(0,0,0,0.35)",
              }}
            >
              {safeTeams[1].name}
              <IconButton
                onClick={onClose}
                size="small"
                sx={{
                  position: "absolute",
                  top: -28,
                  right: -20,
                  color: "#fff",
                  backgroundColor: "rgba(0,0,0,0.35)",
                  "&:hover": { backgroundColor: "rgba(0,0,0,0.55)" },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          {/* scores */}
          <Stack direction="row" justifyContent="center" spacing={20}>
            {safeTeams.map((t) => (
              <Box
                key={t.team_id}
                sx={{
                  width: 180,
                  height: 170,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 96,
                  fontWeight: 800,
                  color: "#fff",
                  borderRadius: 3,
                  background: "radial-gradient(circle at top,#2d3e55,#101827)",
                }}
              >
                {t.score}
              </Box>
            ))}
          </Stack>

          {/* yards */}
          <Stack direction="row" justifyContent="space-between" mt={3} px={{ xs: 3, sm: 18 }}>
            {safeTeams.map((t) => (
              <Typography key={t.team_id} color="#fff" fontWeight={700}>
                {t.yards} YARDS
              </Typography>
            ))}
          </Stack>

          {/* +/- */}
          <Stack direction="row" justifyContent="space-between" mt={3} px={{ xs: 1, sm: 14 }}>
            {safeTeams.map((team) => {
              const remaining = getRemainingYards(team);
              return (
                <Stack key={team.team_id} direction="row" alignItems="center" spacing={{ sm: 1.5, xs: 0.1 }}>
                  <IconButton
                    disabled={!canMinus(team)}
                    onClick={() => updateAdjustment(team.team_id, -10)}
                    sx={{ ...circleButtonSx, opacity: canMinus(team) ? 1 : 0.4 }}
                  >
                    <RemoveIcon sx={{ fontSize: 16, color: "#000" }} />
                  </IconButton>

                  <Box width={60} textAlign="center" color="#fff" fontWeight={700}>
                    {adjustments[team.team_id] ?? 0}
                  </Box>

                  <IconButton onClick={() => updateAdjustment(team.team_id, 10)} sx={circleButtonSx}>
                    <AddIcon sx={{ fontSize: 16, color: "#000" }} />
                  </IconButton>
                </Stack>
              );
            })}
          </Stack>

          <Box textAlign="center" mt={3}>
            <Button
              disabled={!isEdited}
              onClick={handleSave}
              sx={{
                px: 6,
                fontWeight: 700,
                bgcolor: isEdited ? "#7CFC00" : "#444",
                color: "#000",
              }}
            >
              SAVE
            </Button>
          </Box>
        </>
      </Box>
    </Modal>
  );
}
