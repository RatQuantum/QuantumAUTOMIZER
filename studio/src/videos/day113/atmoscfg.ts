// Day 113 atmosphere: battlefield dust drifting by day and at dusk; sparks and ash pouring off the burning chariot;
// night embers and a few fireflies over the field at the "You see" beat.
import type { Layer } from "./atmos";
import { SHOTS, SH, fireAt } from "./story";

export const LAYERS: Layer[] = [
  { kind: "motes", count: 700, span: 14, size: 0.06, colors: ["#e8c890", "#d8b070", "#f2dcb0"], wind: [0.4, 0.1], rise: 0.03 },      // 0 dust
  { kind: "embers", count: 650, span: 12, size: 0.09, colors: ["#ffb040", "#ff7a20", "#ffe08a"], wind: [0.3, 0.05], rise: 1.0 },     // 1 sparks
  { kind: "motes", count: 380, span: 12, size: 0.08, colors: ["#4a3a34", "#6a5a50", "#2a221e"], wind: [0.4, 0.1], rise: 0.5 },      // 2 ash
  { kind: "fireflies", count: 120, span: 18, size: 0.09, colors: ["#ffe86a", "#ffd04a", "#ffffff"], wind: [0.05, 0.02], rise: 0.05 }, // 3
];

export const atmosFor = (id: number, f: number): { on: number[]; ahead: number; cloud: number } => {
  const s = SHOTS[id - 1], k = fireAt(id, f);
  if (id === SH.see) return { on: [1, 3], ahead: 8, cloud: 0.4 };
  if (k > 0) return { on: [1, 2], ahead: 7, cloud: 0.45 };
  return { on: [0], ahead: 7, cloud: s.light === "golden" ? 0.65 : 0.5 };
};
