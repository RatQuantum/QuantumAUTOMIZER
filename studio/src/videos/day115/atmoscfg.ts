// Day 115 atmosphere: pollen in the forest clearing; hot red spores drifting in the gullet; gold petals and motes after
// the burst (the boys safe in the light).
import type { Layer } from "./atmos";
import { SHOTS, SH } from "./story";

export const LAYERS: Layer[] = [
  { kind: "pollen", count: 900, span: 14, size: 0.06, colors: ["#fff2c0", "#ffe08a", "#ffffff"], wind: [0.3, 0.1], rise: 0.02 },    // 0
  { kind: "spores", count: 500, span: 10, size: 0.07, colors: ["#ff6a3a", "#ff9a4a", "#c8303a"], wind: [0.05, 0.02], rise: 0.25 },   // 1 the gullet
  { kind: "petals", count: 240, span: 10, size: 0.11, colors: ["#ffd23a", "#ff8a1a", "#ffffff"], wind: [0.2, 0.05], rise: -0.45 },  // 2
  { kind: "motes", count: 600, span: 12, size: 0.05, colors: ["#ffd88a", "#ffe9b8", "#fff4d8"], wind: [0.1, 0.03], rise: 0.02 },   // 3
];

export const atmosFor = (id: number, f: number): { on: number[]; ahead: number; cloud: number } => {
  const s = SHOTS[id - 1];
  void f;
  if (s.set === "gullet") return { on: [1], ahead: 4, cloud: 0 };
  if (id === SH.burst || id === SH.see) return { on: [2, 3], ahead: 6, cloud: 0.6 };
  return { on: s.light === "golden" ? [3] : [0], ahead: 6, cloud: 0.55 };
};
