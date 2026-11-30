// Where everything stands in Day 113 "Arjuna's chariot burns" (metres, ground at y = 0). One set: the Kurukshetra field
// at the end of the war: a dusty plain, broken chariots and wheels, spent arrows stuck in the ground, torn banners on
// poles, distant tents. Arjuna's chariot stands in the middle facing +x (screen right), four white horses ahead of it.
// The lens mostly looks -z: world +x = screen RIGHT. (Day 114 reuses this battlefield.)
export type V3 = [number, number, number];

export const O = { field: [0, 0, 0] as V3 } as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

/** the chariot: deck centre (on the ground under it), deck height, the driver's seat and the warrior's place on the deck */
export const CHARIOT: V3 = [0, 0, -1.0];
export const DECK_Y = 0.9;
/** wrecks and banners scattered on the field (x, z, yaw) */
export const WRECKS: [number, number, number][] = [[-7, -6, 0.6], [8, -8, -0.4], [-11, 2, 1.2], [12, 1, 2.2], [-3, -13, 0.2], [5, -15, 1.7]];
export const BANNERS: [number, number, string][] = [[-9, -9, "#c8262a"], [10, -11, "#2a6ab0"], [-14, -4, "#e8b030"], [15, -3, "#7a2a8a"], [2, -18, "#2f8a4a"]];
/** Day 114: Bhishma's chariot across the field facing Arjuna's (-x), and the broken wheel lying by Arjuna's chariot */
export const BHISHMA_CH: V3 = [9.5, 0, -2.0];
export const WHEEL_AT: V3 = [2.4, 0, 0.6];
