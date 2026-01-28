// // src/utils/demoGame3Shootout.ts
// import type { Game3CardItem } from "@/components/Game3/types";

// const base = [
//   { key: "power_finisher", label: "Power Finisher" },
//   { key: "placed_finisher", label: "Placed Finisher" },
//   { key: "set_piece_specialist", label: "Set-Piece Specialist" },
//   { key: "one_touch_finisher", label: "One-Touch Finisher" },
//   { key: "ice_cold_finisher", label: "Ice-Cold Finisher" },
// ] as const;

// export const demoGame3Shootout: Game3CardItem[] = [
//   ...base.map((b, i) => ({
//     id: i + 1,
//     team: "red" as const,
//     key: b.key,
//     label: b.label,
//     is_opened: false,
//     question: "Red question...",
//     timer: 0.59,
//   })),
//   ...base.map((b, i) => ({
//     id: i + 101,
//     team: "blue" as const,
//     key: b.key,
//     label: b.label,
//     is_opened: false,
//     question: "Blue question...",
//     timer: 0.59,
//   })),
// ];
