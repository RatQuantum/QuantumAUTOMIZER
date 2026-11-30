// Where everything stands in Day 116 "The Syamantaka jewel, Part 1" (metres, ground at y = 0). Two sets:
// court = Satrajit's palace courtyard in Dwarka (the Day 110 courtyard, here in white and gold: colonnades, the small
// shrine at the back becomes the jewel's stand, the master's seat on the right); forest = the forest outside Dwarka:
// trees, a trail, Prasena's fallen horse, Prasena, the dead lion, then huge footprints leading to a black cave mouth.
// The lens mostly looks -z: world +x = screen RIGHT.
export type V3 = [number, number, number];

export const O = { court: [0, 0, 0] as V3, forest: [1000, 0, 0] as V3 } as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

export const COURT = { x0: -10, x1: 10, z0: -10, z1: 10 } as const;
/** the jewel's stand (the shrine plinth) and the jewel on it */
export const SHRINE: V3 = [0, 0, -5.2];
export const MURTI: V3 = [0, 0.75, -5.7];
export const JEWEL_AT: V3 = [0, 1.05, -5.6];
export const RANA_SEAT: V3 = [5.2, 0, -1.4];
export const TULSI: V3 = [-2.6, 0, 1.6];
export const MEERA_AT: V3 = [0, 0, -2.4];
/** forest (local): the fallen horse, Prasena, the lion, the footprints' line, the cave mouth */
export const HORSE_AT: V3 = [-3.0, 0, 1.0];
export const PRASENA_AT: V3 = [-0.6, 0, 0.0];
export const LION_AT: V3 = [2.2, 0, -1.2];
export const CAVE_AT: V3 = [0, 0, -14];
export const FOREST_TREES: [number, number, number][] = [[-8, -2, 2.8], [-11, 5, 2.6], [8, -3, 2.6], [11, 4, 2.4], [-6, -10, 3.0], [7, -11, 3.0], [-14, -8, 2.8], [14, -9, 2.8], [-5, 9, 2.4], [6, 10, 2.6]];
