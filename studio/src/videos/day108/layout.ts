// Where everything stands in Day 108 "Draupadi's endless sari" (metres, ground at y = 0). One set: the Kuru dice hall in
// Hastinapura. A marble floor, two rows of red-and-gold pillars along z, the throne dais at the back (z < -6) with the
// blind king, the dice board in the middle, the Pandavas on the left (screen left), the Kauravas on the right, the elders
// on the dais steps. Draupadi stands at the centre; Dushasana pulls her sari from her right (screen right). The lens
// mostly stands on the +z side looking -z, so world +x is screen RIGHT.
export type V3 = [number, number, number];

export const O = { hall: [0, 0, 0] as V3 } as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

export const HALL = { x0: -9, x1: 9, z0: -11, z1: 9, h: 6.5 } as const;
/** the throne dais: a raised platform across the back */
export const DAIS = { z0: -11, z1: -6.6, y: 0.6 } as const;
export const PILLAR_X = 5.2;
export const PILLAR_Z = [-5.5, -2.5, 0.5, 3.5, 6.5];
/** the dice board on its low table */
export const DICE: V3 = [0, 0, -4.2];
/** Draupadi at the centre of the hall, Dushasana pulling from her right */
export const DRAUPADI_AT: V3 = [0, 0, 0];
export const DUSH_AT: V3 = [2.1, 0, 0.5];
