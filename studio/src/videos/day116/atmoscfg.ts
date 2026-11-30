// Day 116 atmosphere (Syamantaka Part 1): warm gold motes in Satrajit's house at night (the jewel's light), bright
// pollen in Dwarka by day, forest pollen at sunset, and cold fog specks drifting out of the cave at the end.
import type { Layer } from "./atmos";
import { SHOTS, SH } from "./story";

export const LAYERS: Layer[] = [
  { kind: "motes", count: 700, span: 10, size: 0.05, colors: ["#ffb07a", "#ffd0a0", "#fff0d8"], wind: [0.05, 0.02], rise: 0.02 },  // 0 jewel-lit motes
  { kind: "pollen", count: 900, span: 14, size: 0.06, colors: ["#fff2c0", "#ffe08a", "#ffffff"], wind: [0.3, 0.1], rise: 0.02 },    // 1
  { kind: "spores", count: 520, span: 12, size: 0.08, colors: ["#8a96aa", "#aab4c8", "#6a7488"], wind: [0.0, 0.25], rise: 0.04 },  // 2 cave fog
];

export const atmosFor = (id: number, f: number): { on: number[]; ahead: number; cloud: number } => {
  const s = SHOTS[id - 1];
  void f;
  if (id === SH.hook || id === SH.gold) return { on: [0], ahead: 3, cloud: 0.3 };
  if (id === SH.cave) return { on: [2], ahead: 5, cloud: 0.35 };
  return { on: [1], ahead: 6, cloud: s.light === "golden" ? 0.65 : 0.5 };
};
