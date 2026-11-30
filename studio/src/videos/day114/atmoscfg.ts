// Day 114 atmosphere: battlefield dust; petals at Bhishma's welcome (the old warrior's joy); golden motes at dusk.
import type { Layer } from "./atmos";
import { SHOTS, SH } from "./story";

export const LAYERS: Layer[] = [
  { kind: "motes", count: 700, span: 14, size: 0.06, colors: ["#e8c890", "#d8b070", "#f2dcb0"], wind: [0.4, 0.1], rise: 0.03 },    // 0 dust
  { kind: "petals", count: 240, span: 10, size: 0.11, colors: ["#ffd23a", "#ff8a1a", "#ffffff"], wind: [0.2, 0.05], rise: -0.45 },  // 1
  { kind: "motes", count: 600, span: 12, size: 0.05, colors: ["#ffd88a", "#ffe9b8", "#fff4d8"], wind: [0.1, 0.03], rise: 0.02 },   // 2 gold
];

export const atmosFor = (id: number, f: number): { on: number[]; ahead: number; cloud: number } => {
  const s = SHOTS[id - 1];
  void f;
  if (id === SH.welcome || id === SH.see) return { on: [1, 2], ahead: 6, cloud: 0.6 };
  return { on: [0], ahead: 7, cloud: s.light === "golden" ? 0.65 : 0.5 };
};
