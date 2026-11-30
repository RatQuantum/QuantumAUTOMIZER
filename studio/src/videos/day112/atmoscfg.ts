// Day 112 atmosphere: dusty pollen in the Gokul courtyard by day, golden motes at dusk; in the cosmos a deep field of
// twinkling star specks drifting past the lens; petals at the hug (the mother's love wins).
import type { Layer } from "./atmos";
import { SHOTS, SH } from "./story";

export const LAYERS: Layer[] = [
  { kind: "pollen", count: 900, span: 14, size: 0.06, colors: ["#fff2c0", "#ffe08a", "#ffffff"], wind: [0.3, 0.1], rise: 0.02 },     // 0
  { kind: "motes", count: 700, span: 12, size: 0.05, colors: ["#ffd88a", "#ffe9b8", "#fff4d8"], wind: [0.06, 0.03], rise: 0.015 },  // 1
  { kind: "fireflies", count: 1400, span: 40, size: 0.18, colors: ["#ffffff", "#cfe0ff", "#ffe8b0"], wind: [0.0, -1.2], rise: 0.0 },  // 2 space specks
  { kind: "petals", count: 220, span: 9, size: 0.1, colors: ["#ff5a8a", "#ffd23a", "#ff8a1a"], wind: [0.2, 0.05], rise: -0.4 },      // 3
];

export const atmosFor = (id: number, f: number): { on: number[]; ahead: number; cloud: number } => {
  const s = SHOTS[id - 1];
  void f;
  if (s.set === "cosmos") return { on: [2], ahead: 12, cloud: 0 };
  if (id === SH.tremble || id === SH.see) return { on: [1, 3], ahead: 4, cloud: 0.55 };
  return { on: s.light === "golden" ? [1] : [0], ahead: 5, cloud: 0.5 };
};
