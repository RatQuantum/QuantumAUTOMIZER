// Where everything stands in Day 109 "Brahma hides the calves" (metres, ground at y = 0). Three sets far apart along +x:
// river = the Yamuna bank at noon where the boys eat lunch in a ring and the calves graze; cave = a rocky hill with a dark
// mouth where Brahma hides them asleep; village = Vrindavan at dusk, huts and the mothers waiting at their doors.
// The lens mostly stands on the +z side looking -z, so world +x is screen RIGHT.
export type V3 = [number, number, number];

export const O = { river: [0, 0, 0] as V3, cave: [1000, 0, 0] as V3, village: [2000, 0, 0] as V3 } as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

export const RIV = { z0: -16, z1: -3.2 } as const;
export const WATER_Y = -0.15;
/** the lunch ring on the bank (centre) and the calves' grazing patch */
export const RING: V3 = [0, 0, 0];
export const CALVES: [number, number, number][] = [[3.6, -1.6, 0.6], [5.0, -0.4, 2.4], [4.2, 1.0, -0.4], [6.2, -2.0, 1.4], [5.6, 1.6, 3.0], [3.0, 0.2, 2.2]];
/** Brahma's lotus in the sky over the bank */
export const LOTUS: V3 = [-2.6, 3.6, -3.4];
export const TREES: [number, number, number][] = [[-9, 4.5, 2.6], [9.5, 5.5, 2.4], [-12, 0.5, 2.8], [12.5, -1.0, 2.6], [-10, -19, 3.0], [-3, -20, 3.2], [4.5, -19.5, 2.8], [11, -18.5, 3.0], [-6.5, 7, 2.4]];
/** village huts (x, z, yaw) */
export const HUTS: [number, number, number][] = [[-4.6, -4.2, 0.3], [0.2, -5.4, 0], [4.8, -4.0, -0.3], [-7.6, -0.6, 0.9], [8.0, -0.4, -0.9]];
