// Where everything stands in Day 107 "Krishna dances on Kaliya" (metres, ground at y = 0). One set: the Yamuna at
// Vrindavan. The river runs along x (water from z = RIV.z0 to RIV.z1, its surface at WATER_Y); the near bank (grass and
// sand) is z > RIV.z1, where the cows lie, the cowherd boys and Yashoda stand. The kadamba tree leans out over the
// water from the bank on the left; Kaliya rises in the middle of the river. The lens mostly stands on the +z side
// looking -z, so world +x is screen RIGHT.
export type V3 = [number, number, number];

export const O = { river: [0, 0, 0] as V3 } as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

export const RIV = { z0: -16, z1: -1.2 } as const;
export const WATER_Y = -0.15;
/** the kadamba tree on the bank (trunk foot) and the branch tip Krishna jumps from */
export const KADAMBA: V3 = [-4.2, 0, -0.6];
export const BRANCH: V3 = [-2.6, 3.1, -2.4];
/** Kaliya's body centre in the river; his five hoods fan out from here (story.ts hoodAt) */
export const KALIYA: V3 = [0.4, WATER_Y, -5.2];
/** fallen cows on the bank: x, z, yaw */
export const COWS: [number, number, number][] = [[4.2, -0.4, 0.4], [4.4, 1.6, 2.6], [-4.4, 2.8, -0.6], [6.4, 0.2, 1.2]];
/** trees along the near bank and the far bank */
export const TREES: [number, number, number][] = [[-9, 4.5, 2.6], [9.5, 5.5, 2.4], [-13, 1.5, 2.8], [13.5, 2.0, 2.6],
  [-10, -19, 3.0], [-3, -20, 3.2], [4.5, -19.5, 2.8], [11, -18.5, 3.0], [17, -20, 2.6], [-16, -18, 2.8]];
