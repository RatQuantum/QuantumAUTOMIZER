// Day 111 atmosphere: pollen over the dry grass at noon; embers and ash swirling in the fire; golden pollen under the
// banyan. Clouds: a hot hazy sky over the meadow, soft clouds over the banyan.
import type { Layer } from "./atmos";
import { SHOTS, SH, fireAt } from "./story";

export const LAYERS: Layer[] = [
  { kind: "pollen", count: 900, span: 14, size: 0.06, colors: ["#fff2c0", "#ffe08a", "#ffffff"], wind: [0.35, 0.12], rise: 0.02 },   // 0
  { kind: "embers", count: 600, span: 11, size: 0.09, colors: ["#ffb040", "#ff7a20", "#ffe08a"], wind: [0.4, 0.1], rise: 0.9 },      // 1 fire sparks
  { kind: "motes", count: 380, span: 11, size: 0.08, colors: ["#5a4a44", "#7a6a60", "#3a302c"], wind: [0.5, 0.15], rise: 0.4 },     // 2 ash
  { kind: "petals", count: 180, span: 10, size: 0.1, colors: ["#ffd23a", "#ff8a1a", "#ffffff"], wind: [0.2, 0.05], rise: -0.4 },     // 3
];

export const atmosFor = (id: number, f: number): { on: number[]; ahead: number; cloud: number } => {
  const s = SHOTS[id - 1];
  if (s.set === "meadow") { const k = fireAt(id, f); return { on: k > 0.1 ? [1, 2] : [0], ahead: 5, cloud: k > 0.1 ? 0.25 : 0.45 }; }
  return { on: id === SH.see ? [0, 3] : [0], ahead: 6, cloud: 0.55 };
};
