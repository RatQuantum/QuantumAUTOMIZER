// Per-day atmosphere (edit for each day): the particle layers this short uses, and which ones show in which shot.
// atmos.ts draws them; world.ts calls atmosFor(id, f) every frame (pure function of shot + frame).
// Kinds: motes (golden dust in light, indoors), pollen (outdoor day), fireflies (night), spores (poison / magic rising),
// petals (tumbling flower petals: divine moments), embers (lamps, fire). span = the wrap box (m), size = metres.
import type { Layer } from "./atmos";
import { SHOTS, SH } from "./story";

export const LAYERS: Layer[] = [
  { kind: "pollen", count: 900, span: 14, size: 0.06, colors: ["#fff2c0", "#ffe08a", "#ffffff"], wind: [0.35, 0.12], rise: 0.02 },   // 0
  { kind: "motes", count: 700, span: 12, size: 0.05, colors: ["#ffd88a", "#ffe9b8", "#fff4d8"], wind: [0.06, 0.03], rise: 0.015 },   // 1
  { kind: "fireflies", count: 140, span: 18, size: 0.09, colors: ["#d8ff6a", "#ffe86a", "#a8ff9a"], wind: [0.05, 0.02], rise: 0.03 }, // 2
  { kind: "petals", count: 260, span: 10, size: 0.11, colors: ["#ff8a1a", "#ffd23a", "#ff5a8a"], wind: [0.25, 0.05], rise: -0.45 },  // 3
  { kind: "embers", count: 90, span: 8, size: 0.05, colors: ["#ffb040", "#ff7a20", "#ffe08a"], wind: [0.04, 0.0], rise: 0.35 },     // 4
];

/** which layers show (indices into LAYERS), how far ahead of the lens the wrap box sits (m), the sky's cloud cover 0..1 */
export const atmosFor = (id: number, f: number): { on: number[]; ahead: number; cloud: number } => {
  const s = SHOTS[id - 1];
  void f; void SH;
  if (s.light === "night") return { on: [2, 4], ahead: 6, cloud: 0.35 };
  if (s.inside) return { on: [1], ahead: 4, cloud: 0.4 };
  return { on: [0], ahead: 6, cloud: s.light === "golden" ? 0.6 : 0.5 };
};
