// Timeline of Day 107 "Krishna dances on Kaliya" (English). Shots are anchored to WORDS of the narration
// (stories/day107/words.json). Script formula: paradox hook as fact -> setting -> act -> stakes (coils, mother) ->
// "Wait." turn -> the dance -> "You see," mercy -> payoff + CTA that loops into the hook ("Because a little boy...").
// KB-27: 4 framings in the hook, kicks on impacts; the dance stamps land on a 9-frame beat.
import type { LightName } from "./lights";
import WORDS from "../../../stories/day107/words.json";
import { V3, SetName, at, O, KADAMBA, BRANCH, KALIYA, WATER_Y, COWS } from "./layout";
export type { V3 } from "./layout";

export const FPS = 30;
export const D0 = 0;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- words ----------------
type Word = { w: string; s: number; e: number; beat: number };
const words = WORDS as Word[];
const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, "");
const find = (beat: number, prefix: string, k: number) => {
  const n = norm(prefix);
  let c = 0;
  for (const w of words) if (w.beat === beat && norm(w.w).startsWith(n) && ++c === k) return w;
  throw new Error(`story.ts: word "${prefix}" #${k} not in line ${beat} of words.json`);
};
export const B = (beat: number, prefix: string, k = 1) => Math.round(find(beat, prefix, k).s * FPS);
export const BE = (beat: number, prefix: string, k = 1) => Math.round(find(beat, prefix, k).e * FPS);
export const LS = (beat: number) => Math.round(Math.min(...words.filter((w) => w.beat === beat).map((w) => w.s)) * FPS);
export const LE = (beat: number) => Math.round(Math.max(...words.filter((w) => w.beat === beat).map((w) => w.e)) * FPS);
export const LEADF = 2;
export const talkAt = (beat: number, f: number) => {
  const t = f / FPS;
  for (const w of words) if (w.beat === beat && t >= w.s && t < w.e) { const n = Math.max(1, Math.round((w.e - w.s) / 0.17)); return Math.abs(Math.sin(Math.PI * ((t - w.s) / (w.e - w.s)) * n)); }
  return 0;
};
/** quoted speech: the wives' "Spare him, Lord!" */
export const QUOTED: Record<number, number> = { 6: B(6, "spare") };
export const speakAt = (beat: number, f: number) => (QUOTED[beat] !== undefined && f >= QUOTED[beat] - 2 ? talkAt(beat, f) : 0);
export const wordFrames = (beat: number) => words.filter((w) => w.beat === beat).map((w) => Math.round(w.s * FPS));
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
export const END_CARD = B(8, "comment") - 2;
/** the CTA pill and the red caption words */
export const CTA_WORD = "YAMUNA";
export const KEY_WORDS = ["poison", "hundred", "stay", "black", "fell", "jumped", "coils", "screamed", "wait", "snapped", "dance", "stamped", "spare", "kill", "river", "never", "yamuna"];
export const TOTAL = VOICE_END + 12;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const POISON = L(1, "poison"), HUNDRED = L(1, "hundred"), STAY = L(1, "stay"), FEET = L(1, "feet");
export const BLACK = L(2, "black"), KALIYAW = L(2, "kaliya"), COWW = L(2, "cows"), FELL = L(2, "fell");
export const CLIMB = L(3, "climbed"), JUMP = L(3, "jumped"), INTO = L(3, "poison");
export const WRAP = L(4, "wrapped"), COILS = L(4, "coils"), MOTHER = L(4, "mother"), SCREAM = L(4, "screamed"), FRIENDS = L(4, "friends");
export const WAIT = L(5, "wait"), BIGGER = L(5, "bigger"), SNAP = L(5, "snapped"), LEAPT = L(5, "leapt"), DANCE = L(5, "dance");
export const ROSE = L(6, "rose"), STAMP = L(6, "stamped"), WIVES = L(6, "wives"), SPARE = L(6, "spare");
export const SEE = L(7, "see"), KILL = L(7, "kill"), SEA = L(7, "sea"), GAVE = L(7, "gave"), RIVER = L(7, "river");
export const NEVER = L(8, "never"), COMMENT = L(8, "comment");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number }?][] = [
  ["hook", 0, "golden", "river", { sunAz: 30, sunEl: 12 }],
  ["black", LS(2) - 3, "day", "river", { sunAz: 80, sunEl: 40 }],
  ["tree", LS(3) - 3, "day", "river", { sunAz: 100, sunEl: 40 }],
  ["coils", LS(4) - 3, "golden", "river", { sunAz: 40, sunEl: 12 }],
  ["mother", MOTHER - 3, "golden", "river", { sunAz: 150, sunEl: 12 }],
  ["grow", LS(5) - 3, "golden", "river", { sunAz: 30, sunEl: 12 }],
  ["dance", LS(6) - 3, "golden", "river", { sunAz: 30, sunEl: 12 }],
  ["wives", WIVES - 3, "golden", "river", { sunAz: 20, sunEl: 10 }],
  ["mercy", LS(7) - 3, "day", "river", { sunAz: 80, sunEl: 40 }],
  ["end", LS(8) - 3, "golden", "river", { sunAz: 150, sunEl: 10 }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
export const FLASH_AT = SNAP;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = SH.end;
export const XFADE: Record<number, number> = { [SH.mercy]: 8 };
export const blackoutAt = (_f: number) => 0;
export const POOL: Record<number, [number, number, number, number]> = {};
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const S0 = (n: string) => SHOTS[SH[n] - 1].a;
export const S1 = (n: string) => SHOTS[SH[n] - 1].b;

// ---------------- Kaliya and the river (pure functions of shot + frame) ----------------
/** 0 = black poison, 1 = clean blue (from "river" in line 7) */
export const cleanAt = (f: number) => smooth((f - RIVER) / 24);
/** how far Kaliya is up out of the water 0..1 (hidden while Krishna is in the tree; rises on "Kaliya" in line 2) */
export const riseAt = (id: number, f: number) => {
  if (id === SH.black) return smooth((f - KALIYAW) / 12) * (1 - smooth((f - COWW) / 10));
  if (id === SH.tree) return 0;
  if (id === SH.mercy || id === SH.end) return id === SH.end ? 0 : 1 - smooth((f - SEA) / 30);
  return 1;
};
/** Kaliya swims away downstream (-x) once he is sent to the sea */
export const awayAt = (id: number, f: number) => (id === SH.mercy ? 0.12 * Math.max(0, f - SEA) : 0);
/** the dance: one stamp every 9 frames from "dance" (and in the hook); the centre hood dips on each stamp */
export const dancing = (id: number, f: number) => id === SH.hook || id === SH.dance || id === SH.wives || (id === SH.grow && f >= DANCE);
export const STEP = 9;
export const stampK = (f: number) => { const n = ((f % STEP) + STEP) % STEP; return n < 3 ? n / 3 : 1 - (n - 3) / (STEP - 3); };
/** hood i (0..4, 2 = the centre one Krishna dances on): world position of the top of the hood */
export const hoodAt = (i: number, id: number, f: number): V3 => {
  const r = riseAt(id, f), a = (i - 2) * 0.42, sway = 0.12 * Math.sin(f * 0.11 + i * 1.7);
  const h = 1.3 + 0.35 * Math.cos((i - 2) * 0.9) + (i === 2 ? 0.25 : 0);
  const dip = dancing(id, f) ? (i === 2 ? 0.22 * (1 - stampK(f)) : 0.12 * Math.sin(f * 0.35 + i * 2.1)) : 0;
  return [KALIYA[0] + Math.sin(a) * 1.2 + sway - awayAt(id, f), WATER_Y + (h - dip) * r - 1.2 * (1 - r), KALIYA[2] + Math.cos(a) * 0.3 - 0.2];
};
/** the coils round Krishna: 0 = none, 1 = tight (from "wrapped" to "snapped"), then they burst out over 8 f */
export const coilAt = (id: number, f: number) => (id === SH.coils || id === SH.mother ? smooth((f - WRAP) / 10) : id === SH.grow && f < SNAP + 8 ? (f < SNAP ? 1 : 1 + (f - SNAP) / 3) : 0);
/** where Krishna is in the river while bound (at the water, in front of the hoods) */
export const BOUND: V3 = [KALIYA[0] + 0.1, WATER_Y - 0.55, KALIYA[2] + 1.3];
/** the cows lie down until the river is clean, then stand */
export const cowsUp = (id: number, f: number) => id === SH.end || (id === SH.mercy && f >= GAVE);

// ---------------- marks ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const rv = (x: number, y: number, z: number): V3 => at("river", x, y, z);
export const AT = {
  yashoda: rv(-1.6, 0, 1.6), nanda: rv(-2.6, 0, 2.1),
  boys: [rv(0.6, 0, 1.0), rv(1.5, 0, 1.6), rv(-0.4, 0, 2.4), rv(2.5, 0, 2.2)] as V3[],
  krishnaBank: rv(0.4, 0, 0.4),
  wives: [rv(-1.4, WATER_Y - 0.7, -3.6), rv(-0.4, WATER_Y - 0.7, -3.2), rv(1.5, WATER_Y - 0.7, -3.3), rv(2.5, WATER_Y - 0.7, -3.7)] as V3[],
};
export const COWS_AT = COWS;
/** Krishna's jump from the branch into the river (a parabola, splash on arrival) */
export const jumpAt = (f: number): V3 => { const u = clamp01((f - JUMP) / 14); return [BRANCH[0] + (BOUND[0] - BRANCH[0]) * u, BRANCH[1] + 0.9 * Math.sin(Math.PI * u) * (1 - u) + (WATER_Y - 0.6 - BRANCH[1]) * u * u, BRANCH[2] + (BOUND[2] - BRANCH[2]) * u]; };
export const SPLASH = JUMP + 14;

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixCam(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const R = (deg: number) => (deg * Math.PI) / 180;
type RK = { f: number; pos: V3; look: V3; fov?: number; roll?: number; ease?: boolean };
const rail = (ks: RK[]) => (f: number): Shot => {
  const n = ks.length, val = (k: RK) => [...k.pos, ...k.look, k.fov ?? 40, k.roll ?? 0];
  const out = (v: number[]): Shot => ({ pos: v.slice(0, 3) as V3, look: v.slice(3, 6) as V3, fov: v[6], roll: v[7] });
  if (f <= ks[0].f || n === 1) return out(val(ks[0]));
  if (f >= ks[n - 1].f) return out(val(ks[n - 1]));
  let i = 0; while (f >= ks[i + 1].f) i++;
  const a = ks[i], b = ks[i + 1], h = b.f - a.f, u = (f - a.f) / h, va = val(a), vb = val(b);
  const tan = (j: number) => { if (ks[j].ease) return val(ks[j]).map(() => 0); const p = ks[Math.max(0, j - 1)], q = ks[Math.min(n - 1, j + 1)], vp = val(p), vq = val(q); return vp.map((x, m) => (vq[m] - x) / (q.f - p.f)); };
  const ma = tan(i), mb = tan(i + 1), u2 = u * u, u3 = u2 * u;
  return out(va.map((x, m) => (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * ma[m] + (-2 * u3 + 3 * u2) * vb[m] + (u3 - u2) * h * mb[m]));
};
const eye = (p: V3, h = 1.5): V3 => [p[0], p[1] + h, p[2]];
/** a still hood top for framing (the dance moves the hood; the lens holds steady) */
const H2: V3 = [KALIYA[0], WATER_Y + 1.9, KALIYA[2] - 0.2];
const Y = AT.yashoda, KB = AT.krishnaBank, CW: V3 = [COWS[3][0], 0, COWS[3][1]];

const CAMS: Record<number, Key[]> = {
  // HOOK: low on the water, looking up at the boy dancing on the hoods -> cut "hundred": wide on all five hoods ->
  // cut "stay": tight on his feet on the hood
  [SH.hook]: [
    { f: 0, s: rail([
      { f: 0, pos: add(H2, [0.9, -1.4, 3.6]), look: add(H2, [0, 1.0, 0]), fov: 50, roll: R(-8) },
      { f: HUNDRED - 2, pos: add(H2, [0.4, -1.2, 3.0]), look: add(H2, [0, 1.1, 0]), fov: 44, roll: R(3) },
    ]) },
    { f: HUNDRED, cut: true, s: rail([
      { f: HUNDRED, pos: add(H2, [-1.2, 1.0, 7.4]), look: add(H2, [0, 0.2, 0]), fov: 46, roll: R(4) },
      { f: STAY, pos: add(H2, [-0.8, 0.9, 6.6]), look: add(H2, [0, 0.3, 0]), fov: 44, roll: R(-2) },
    ]) },
    { f: STAY, cut: true, s: rail([
      { f: STAY, pos: add(H2, [0.9, 0.5, 3.6]), look: add(H2, [0, 0.5, 0]), fov: 34, roll: R(-5) },
      { f: S1("hook"), pos: add(H2, [0.7, 0.55, 3.2]), look: add(H2, [0, 0.55, 0]), fov: 32, roll: R(3) },
    ]) },
  ],
  // BLACK: crane down over the black river; Kaliya's hoods break the surface on "Kaliya"; cut low to a fallen cow
  [SH.black]: [
    { f: S0("black"), s: rail([
      { f: S0("black"), pos: rv(2.0, 8.5, 9.0), look: rv(0.0, 0.0, -5.0), fov: 50, roll: R(-3) },
      { f: KALIYAW + 6, ease: true, pos: rv(1.2, 3.6, 7.0), look: rv(0.4, 0.8, -5.0), fov: 46, roll: R(2) },
    ]) },
    { f: COWW, cut: true, s: rail([
      { f: COWW, pos: add(CW, [1.8, 1.0, 2.6]), look: add(CW, [0, 0.4, 0]), fov: 40, roll: R(-4) },
      { f: S1("black"), pos: add(CW, [1.5, 0.9, 2.2]), look: add(CW, [0, 0.35, 0]), fov: 36, roll: R(2) },
    ]) },
  ],
  // TREE: up the kadamba to the boy on the branch; he leaps on "jumped"; follow him down into the splash
  [SH.tree]: [{ f: S0("tree"), s: rail([
    { f: S0("tree"), pos: add(BRANCH, [2.6, -1.4, 5.4]), look: add(BRANCH, [0.2, 0.9, 0]), fov: 42, roll: R(4) },
    { f: JUMP - 2, ease: true, pos: add(BRANCH, [2.2, -1.0, 4.6]), look: add(BRANCH, [0.2, 1.0, 0]), fov: 40, roll: R(-3) },
    { f: SPLASH + 2, ease: true, pos: add(KALIYA, [1.4, 1.4, 6.6]), look: add(KALIYA, [0, 0.3, 1.3]), fov: 46, roll: R(4) },
    { f: S1("tree"), pos: add(KALIYA, [1.2, 1.3, 6.2]), look: add(KALIYA, [0, 0.3, 1.3]), fov: 44, roll: R(2) },
  ]) }],
  // COILS: in on Krishna bound in the coils, the hoods towering behind
  [SH.coils]: [{ f: S0("coils"), s: rail([
    { f: S0("coils"), pos: add(KALIYA, [-1.2, 1.3, 6.0]), look: add(KALIYA, [0, 1.0, 0.8]), fov: 46, roll: R(-4) },
    { f: S1("coils"), pos: add(KALIYA, [-0.6, 0.9, 4.4]), look: add(KALIYA, [0.1, 0.8, 1.2]), fov: 40, roll: R(3) },
  ]) }],
  // MOTHER: Yashoda on the bank screaming -> the friends gasping
  [SH.mother]: [
    { f: S0("mother"), s: rail([
      { f: S0("mother"), pos: add(Y, [0.4, 1.5, -2.6]), look: eye(Y, 1.35), fov: 38, roll: R(5) },
      { f: FRIENDS, pos: add(Y, [0.3, 1.5, -2.2]), look: eye(Y, 1.4), fov: 34, roll: R(-2) },
    ]) },
    { f: FRIENDS, cut: true, s: rail([
      { f: FRIENDS, pos: add(AT.boys[1], [-0.4, 1.1, -3.0]), look: add(AT.boys[1], [-0.4, 1.0, 0]), fov: 44, roll: R(-4) },
      { f: S1("mother"), pos: add(AT.boys[1], [-0.3, 1.1, -2.6]), look: add(AT.boys[1], [-0.4, 1.0, 0]), fov: 42, roll: R(2) },
    ]) },
  ],
  // GROW: "Wait." on the bound boy; he grows, the coils burst (flash), he leaps up onto the hoods; tilt up after him
  [SH.grow]: [{ f: S0("grow"), s: rail([
    { f: S0("grow"), pos: add(BOUND, [0.5, 1.6, 3.4]), look: add(BOUND, [0, 1.3, 0]), fov: 40, roll: R(3) },
    { f: SNAP + 2, ease: true, pos: add(BOUND, [0.6, 1.4, 4.4]), look: add(BOUND, [0, 1.8, 0]), fov: 46, roll: R(-4) },
    { f: LEAPT + 10, ease: true, pos: add(H2, [0.8, -0.6, 4.2]), look: add(H2, [0, 0.9, 0]), fov: 44, roll: R(5) },
    { f: S1("grow"), pos: add(H2, [0.5, -0.5, 3.8]), look: add(H2, [0, 0.9, 0]), fov: 42, roll: R(-3) },
  ]) }],
  // DANCE: an orbit round the dancing boy on the hoods; push on "stamped"
  [SH.dance]: [{ f: S0("dance"), s: rail([
    { f: S0("dance"), pos: add(H2, [-2.4, 0.2, 4.0]), look: add(H2, [0, 0.8, 0]), fov: 44, roll: R(-4) },
    { f: STAMP + 2, ease: true, pos: add(H2, [-0.6, 0.0, 3.0]), look: add(H2, [0, 0.6, 0]), fov: 38, roll: R(3) },
    { f: S1("dance"), pos: add(H2, [0.2, 0.1, 2.9]), look: add(H2, [0, 0.6, 0]), fov: 36, roll: R(5) },
  ]) }],
  // WIVES: the Naga wives rise from the water with folded hands; the dancer behind them
  [SH.wives]: [{ f: S0("wives"), s: rail([
    { f: S0("wives"), pos: rv(0.4, 1.1, 1.4), look: rv(0.4, 0.8, -3.4), fov: 46, roll: R(3) },
    { f: S1("wives"), pos: rv(0.4, 1.0, 0.4), look: rv(0.4, 0.8, -3.4), fov: 42, roll: R(-2) },
  ]) }],
  // MERCY: high and wide: Kaliya swims away downstream, the water turns blue on "river", the cows get up
  [SH.mercy]: [{ f: S0("mercy"), s: rail([
    { f: S0("mercy"), pos: rv(3.4, 5.0, 8.4), look: rv(-1.0, 0.0, -5.0), fov: 50, roll: R(-2) },
    { f: S1("mercy"), pos: rv(1.6, 3.2, 7.6), look: rv(-1.0, 0.4, -3.0), fov: 48, roll: R(2) },
  ]) }],
  // END: the boy on the bank with his mother and friends, the clean blue river behind
  [SH.end]: [{ f: S0("end"), s: rail([
    { f: S0("end"), pos: add(KB, [0.2, 1.8, 6.2]), look: add(KB, [-0.4, 1.0, 0]), fov: 44, roll: R(2) },
    { f: S1("end"), pos: add(KB, [0.1, 1.7, 5.4]), look: add(KB, [-0.4, 1.05, 0]), fov: 44, roll: R(-1) },
  ]) }],
};
const KICKS: number[] = [POISON, HUNDRED, STAY, BLACK, FELL, JUMP, SPLASH, WRAP, SCREAM, WAIT, SNAP, LEAPT, STAMP, SPARE, RIVER];
const T = (f: number) => f / FPS;
export const kickAt = (t: number) => {
  let a = 0;
  for (const f0 of KICKS) {
    const n = Math.floor(t * FPS - f0 + 1e-6);
    if (n >= 0 && n < 7) a += 1.6 * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const Ln = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * Ln * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.006 };
};
export const zoomBlurAt = (f: number) => {
  const pk = (f0: number, s: number, len = 12) => (f > f0 - 2 && f < f0 + len ? s * Math.sin((Math.PI * (f - f0 + 2)) / (len + 2)) : 0);
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(JUMP, 0.06, 14), pk(SNAP, 0.08), pk(LEAPT, 0.05));
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
export const rideOf = (_id: number, _f: number) => 0;
void O; void KADAMBA; void FEET; void INTO; void COILS; void BIGGER; void ROSE; void KILL; void NEVER; void COMMENT; void CLIMB; void SEE; void BLACK;
