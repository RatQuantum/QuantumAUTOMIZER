// Where everything stands in Day 115 "Aghasura" (metres, ground at y = 0). Two sets:
// forest = a Vrindavan forest clearing where the demon snake lies like a green-grey mountain ridge, its head facing the
// lens (+z) with the jaws gaping like a cave and its red tongue lying on the ground like a road; gullet = inside the
// snake: a dark red tunnel narrowing into the dark. The lens mostly looks -z: world +x = screen RIGHT.
export type V3 = [number, number, number];

export const O = { forest: [0, 0, 0] as V3, gullet: [1000, 0, 0] as V3 } as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

/** the snake's head: the hinge of its jaws, the mouth opening's centre (ground level) */
export const HEAD: V3 = [0, 0, -9.0];
export const MOUTH_W = 5.0, MOUTH_H = 4.2;
/** the tongue "road": from the mouth out toward the lens */
export const ROAD = { z0: -8.0, z1: 4.0, w: 2.2 } as const;
export const TREES: [number, number, number][] = [[-11, -4, 2.8], [-10, 5, 2.4], [12, -4, 2.6], [15, 5, 2.6], [-15, -12, 3.0], [15, -14, 3.0], [-9, 14, 2.4], [-14, 9, 2.6]];
