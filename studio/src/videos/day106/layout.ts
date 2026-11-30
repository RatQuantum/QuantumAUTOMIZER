// Where everything stands in Day 106 "Draupadi's one grain" (metres, ground at y = 0). Three sets far apart along +x:
// ashram = the Pandavas' forest hermitage (a thatched leaf hut, a clay hearth with the magic copper pot, banana plants,
// a ring of big round forest trees, a path coming in from the right); river = the river bank where Durvasa's ten
// thousand disciples bathe and then run; map = a toy model of the same forest for the "You see" explanation (a golden
// line from Krishna to every tiny sage). The lens mostly stands on the +z side looking -z, so world +x is screen RIGHT.
// Shared by home.ts (geometry), cast.ts and story.ts.
export type V3 = [number, number, number];

export const O = {
  ashram: [0, 0, 0] as V3,
  river: [1000, 0, 0] as V3,
  map: [2000, 0, 0] as V3,
} as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

// ---- the hermitage (ashram set, local = world) ----
/** the leaf hut: a raised mud plinth from x0..x1, z0..z1 at height y, bamboo posts, a steep thatched roof to h */
export const HUT = { x0: -4.6, x1: -0.6, z0: -5.6, z1: -2.6, y: 0.22, h: 3.2 } as const;
/** the clay hearth (three stones) with the magic copper pot on it, in front of the hut */
export const HEARTH: V3 = [0.6, 0, -1.6];
/** the pot's rim (the one grain sticks here), its radius and height above the hearth's foot */
export const POT = { r: 0.32, h: 0.62, base: 0.2 } as const;
export const RIM: V3 = [HEARTH[0] + 0.22, HEARTH[1] + POT.base + POT.h - 0.01, HEARTH[2] + POT.r * 0.72];
/** the forest path from the right edge into the clearing (Durvasa walks in along it) */
export const PATH = { x0: 2.2, x1: 14, z: 0.6, w: 1.6 } as const;
/** round forest trees around the clearing (crowns, trunk) */
export const TREES: [number, number, number][] = [
  [-8.5, -9.5, 2.6], [-3.0, -11.0, 3.0], [3.4, -10.2, 2.8], [8.6, -8.0, 2.4], [10.5, -3.0, 2.2], [-10.5, -3.2, 2.5],
  [-12.0, 3.5, 2.4], [12.6, 5.0, 2.6], [6.5, -13.5, 3.2], [-6.5, -14.5, 3.0], [-14.5, -7.0, 2.8], [15.0, -9.5, 2.8],
];
/** banana plants round the hut */
export const BANANAS: V3[] = [[-5.6, 0, -2.4], [-5.2, 0, -6.4], [0.4, 0, -6.2]];

// ---- the river bank (river set, local) ----
/** the water runs along x; the near bank (sand, a few ghat steps) is z > RIV.z1, the water from z0..z1 */
export const RIV = { z0: -9.0, z1: -2.2, steps: 3 } as const;

// ---- the toy forest (map set, local) ----
export const MAP = { half: 10 } as const;
/** the tiny hut on the map (Krishna stands here) and the tiny river where the tiny sages are */
export const MAP_HUT: V3 = at("map", -4.0, 0, 1.5);
export const MAP_RIVER: V3 = at("map", 4.5, 0, -3.5);
