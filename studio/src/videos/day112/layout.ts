// Where everything stands in Day 112 "Yashoda sees the universe" (metres, ground at y = 0). Two sets:
// gokul = Yashoda's courtyard in Gokul (thatched huts, a dirt yard, a churning pot, a tulsi, trees); cosmos = the
// universe inside Krishna's mouth: a starfield (night sky), the sun, the moon, planets (one ringed, one ocean-blue, one
// rocky with mountains) and a tiny island of Gokul floating in space with a tiny Yashoda on it. The lens mostly looks -z.
export type V3 = [number, number, number];

export const O = { gokul: [0, 0, 0] as V3, cosmos: [1000, 0, 0] as V3 } as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

/** huts round the courtyard (x, z, yaw) and the churning pot */
export const HUTS: [number, number, number][] = [[-5.2, -5.4, 0.3], [0.4, -6.6, 0], [5.4, -5.0, -0.3], [-8.4, -0.8, 0.9], [8.6, -0.6, -0.9]];
export const CHURN: V3 = [-2.4, 0, -2.6];
export const TREES: [number, number, number][] = [[-12, -7, 2.6], [12, -8, 2.8], [-11, 4, 2.4], [11.5, 4.5, 2.6], [-4, -13, 3.0], [5, -13.5, 3.0]];
/** cosmos: where things float (cosmos-local metres; the lens flies through from +z to -z) */
export const SUN_AT: V3 = [9, 14, -60];
export const MOON_AT: V3 = [-7, 9, -34];
export const PLANETS: { p: V3; r: number; col: string; ring?: boolean; kind?: "ocean" | "rock" }[] = [
  { p: [6, 4, -14], r: 2.4, col: "#e8a040", ring: true },
  { p: [-5, -2, -22], r: 3.0, col: "#2a7ad8", kind: "ocean" },
  { p: [4.5, -4, -30], r: 2.6, col: "#8a7a6a", kind: "rock" },
  { p: [-9, 6, -48], r: 1.6, col: "#c84a3a" },
  { p: [12, -6, -40], r: 1.2, col: "#7ac8a0" },
];
/** the tiny Gokul floating in space */
export const MINI: V3 = [0, 0, -6];
