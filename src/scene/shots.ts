// The four places of the walk. Units are metres: x to the right, y away from the visitor, z up.
// The numbers must match the camera each picture was made with, so that the layers fit together in depth.
export type Kind = 'tall' | 'wide';

export interface View {
  fov: number; // height of the picture, in degrees
  hor: number; // how far down the picture the horizon lies
  w: number;
  h: number;
}

export interface Card {
  name: string;
  d: number; // distance from the camera
  ground?: number[][]; // lies on the ground instead of standing: [y, z] from near to far
  sway?: number; // how much the wind moves it
  wave?: number; // night only: when its lanterns light up, 0 = first
  lit?: boolean; // has a dark and a lantern-lit picture
  slide?: number; // metres it moves aside when the visitor arrives
  keep?: number; // near things follow the finger less, so that their cut edges stay outside the screen
}

export interface Shot {
  id: string;
  view: Record<Kind, View>;
  cards: Card[];
  walk: Record<Kind, number>; // how far the visitor walks in this place
  gate?: { y: number; x: number; z0: number; z1: number }; // the opening through which the next place appears
  light: { dir: [number, number]; color: [number, number, number] }; // light on the glass titles
  petals: [number, number, number];
  sun?: Record<Kind, number>; // how far to the side the sun rises: above the peak
}

const tall = (fov: number, hor: number): View => ({ fov, hor, w: 1200, h: 1900 });
const wide = (fov: number, hor: number): View => ({ fov, hor, w: 2200, h: 1160 });

export const shots: Shot[] = [
  {
    id: 's1',
    view: { tall: tall(46, 0.715), wide: wide(33, 0.69) },
    cards: [
      { name: 'fuji', d: 11000 },
      { name: 'hills', d: 2600 },
      { name: 'shore', d: 74, sway: 0.0012 },
      { name: 'gate', d: 37 },
      { name: 'branch', d: 2.4, sway: 0.0045, keep: 0.2 },
    ],
    walk: { tall: 30.5, wide: 33 },
    gate: { y: 37, x: 3.72, z0: 0, z1: 7.75 },
    light: { dir: [0.7, 0.6], color: [1, 0.86, 0.74] },
    petals: [1, 0.8, 0.86],
  },
  {
    id: 's2',
    view: { tall: tall(56, 0.8), wide: wide(50, 0.8) },
    cards: [
      { name: 'ground', d: 0, ground: [[0.9, 0], [5.2, 0], [60, 22.36], [60, 75]] },
      { name: 'far', d: 34, sway: 0.0008 },
      { name: 'mid', d: 18, sway: 0.0012 },
      { name: 'man', d: 13.9 },
      { name: 'near', d: 11.2, sway: 0.0018 },
    ],
    walk: { tall: 7, wide: 8.9 },
    gate: { y: 11.2, x: 2.16, z0: 2.4, z1: 6.86 },
    light: { dir: [0.7, 0.6], color: [1, 0.88, 0.72] },
    petals: [1, 0.86, 0.91],
  },
  {
    id: 's3',
    view: { tall: tall(46, 0.7), wide: wide(42, 0.74) },
    cards: [
      { name: 'hills', d: 60 },
      { name: 'ground', d: 0, ground: [[1.6, 0], [60, 0], [60, 40]], lit: true },
      { name: 'hall', d: 33, lit: true, wave: 0.72 },
      { name: 'trees', d: 19, lit: true, wave: 0.45, sway: 0.0012 },
      { name: 'row3', d: 17.2, lit: true, wave: 0.42 },
      { name: 'row2', d: 12.2, lit: true, wave: 0.22 },
      { name: 'man', d: 10.4, lit: true, wave: 0.12 },
      { name: 'row1', d: 7.6, lit: true, wave: 0 },
    ],
    walk: { tall: 4.4, wide: 4.4 },
    light: { dir: [0, -0.9], color: [1, 0.72, 0.44] },
    petals: [0.62, 0.56, 0.78],
  },
  {
    id: 's4',
    view: { tall: tall(46, 0.66), wide: wide(33, 0.6) },
    cards: [
      { name: 'far', d: 16000 },
      { name: 'ledge', d: 6.4 },
      { name: 'man', d: 6.35 },
      { name: 'pine', d: 6, sway: 0.0012, keep: 0.5, slide: -0.95 },
    ],
    walk: { tall: 0, wide: 0 },
    light: { dir: [0.1, 0.2], color: [1, 0.82, 0.58] },
    petals: [1, 0.78, 0.74],
    sun: { tall: 0.112, wide: -0.205 },
  },
];
