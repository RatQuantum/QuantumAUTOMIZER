// Where everything stands in Day 110 "Meera's poison cup" (metres, ground at y = 0). One set: a Rajput palace courtyard
// at Chittor. Pink sandstone paving, a colonnade of cusped arches on three sides, a small white temple (a shrine with a
// curved spire) at the back where Krishna's image stands, the Rana's cushioned seat under a canopy on the right, a tulsi
// pot in the middle. Meera stands before the shrine. The lens mostly stands on the +z side looking -z: world +x = screen RIGHT.
export type V3 = [number, number, number];

export const O = { court: [0, 0, 0] as V3 } as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

export const COURT = { x0: -10, x1: 10, z0: -10, z1: 10 } as const;
/** the shrine: its plinth front edge, the image of Krishna on the altar */
export const SHRINE: V3 = [0, 0, -5.2];
export const MURTI: V3 = [0, 0.75, -5.7];
/** the Rana's seat (right), the tulsi pot (centre front) */
export const RANA_SEAT: V3 = [5.2, 0, -1.4];
export const TULSI: V3 = [-2.6, 0, 1.6];
export const MEERA_AT: V3 = [0, 0, -2.4];
