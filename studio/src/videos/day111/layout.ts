// Where everything stands in Day 111 "Krishna swallows the forest fire" (metres, ground at y = 0). Two sets:
// meadow = the edge of the Vrindavan forest: tall dry golden grass (munja), scattered trees, the cows wandering in; the
// fire rings the boys in the middle of the grass. banyan = the Bhandira banyan: a huge tree with hanging roots on a
// green lawn by the Yamuna, where they open their eyes. The lens mostly looks -z: world +x = screen RIGHT.
export type V3 = [number, number, number];

export const O = { meadow: [0, 0, 0] as V3, banyan: [1000, 0, 0] as V3 } as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

/** the patch of tall grass (x0..x1, z0..z1) and the clearing in its middle where the boys huddle */
export const GRASS = { x0: -16, x1: 16, z0: -18, z1: 6 } as const;
export const HUDDLE: V3 = [0, 0, -2.0];
/** the fire ring round the huddle (radius) */
export const RING_R = 4.2;
export const TREES: [number, number, number][] = [[-11, -12, 2.8], [-4, -16, 3.0], [5, -15, 2.6], [12, -11, 2.8], [-14, -3, 2.6], [14, -2, 2.4], [-8, 6, 2.4], [9, 7, 2.6]];
/** cows in the grass (x, z, yaw) */
export const COWS: [number, number, number][] = [[-3.6, -6.5, 0.6], [3.4, -7.4, 2.4], [6.4, -4.2, 1.8], [-6.2, -3.6, -0.4]];
/** the banyan's trunk */
export const BANYAN: V3 = [0, 0, -5.0];
