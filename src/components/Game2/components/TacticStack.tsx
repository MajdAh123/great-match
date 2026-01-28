// src/components/Game2/components/TacticStack.tsx
"use client";

import * as React from "react";
import { Box } from "@mui/material";
import type { Team, TacticKey } from "../types";
import { TACTICS, STACK_AREA } from "../utils/game2Tactics";
import TacticCardTile from "./TacticCardTile";

type Props = {
    team: Team;
    disabled: boolean;
    openedMap: Record<TacticKey, boolean>;
    onPick: (key: TacticKey) => void;
};

export default function TacticStack({ team, disabled,openedMap, onPick }: Props) {
    return (
        <Box
            sx={{
                display: "grid",
                justifyItems: "center",
                alignItems: "center",
                gap: { xs: 1.2, md: 1.8 },
                backgroundColor: "rgba(238, 241, 241, 0.65)",
                border: "3px solid #0092BC",
                borderRadius: 5,
                // ✅ layout like screenshot
                gridTemplateColumns: { xs: "repeat(6, 1fr)", md: "repeat(6, 1fr)" },
                gridTemplateAreas: {
                    xs: `
        "a a a b b b"
        "c c c d d d"
        "e e e e e e"
      `,
                    md: `
        "a a b b c c"
        ". d d e e ."
      `,
                },
            }}
        >
            {TACTICS.map((t) => (
                <TacticCardTile
                    key={`${team}-${t.key}`}
                    team={team}
                    tacticKey={t.key}
                    label={t.label}
                    disabled={disabled}
                    opened={openedMap[t.key]}
                    area={STACK_AREA[t.key]}
                    raise={t.key === "counterattack"}   // ✅ only counterattack goes higher
                    onPick={() => onPick(t.key)}
                />
            ))}

        </Box>
    );
}
