// Timeline of Day 116 "The Syamantaka jewel, Part 1" (English). Shots are anchored to WORDS of the narration
// (stories/day116/words.json). Formula: paradox hook as fact -> setting -> stakes -> "Wait." turn -> the miracle ->
// "You see," the meaning -> payoff + CTA that loops into the hook. Atmosphere (clouds + particles): atmoscfg.ts.
import type { LightName } from "./lights";
import WORDS from "../../../stories/day116/words.json";
import { V3, SetName, at, O, COURT, SHRINE, MURTI, JEWEL_AT, RANA_SEAT, TULSI, MEERA_AT, HORSE_AT, PRASENA_AT, LION_AT, CAVE_AT, FOREST_TREES } from "./layout";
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
export const QUOTED: Record<number, number> = { 4: B(4, "give"), 7: B(7, "krishna"), 8: B(8, "then") };
export const speakAt = (beat: number, f: number) => (QUOTED[beat] !== undefined && f >= QUOTED[beat] - 2 ? talkAt(beat, f) : 0);
export const wordFrames = (beat: number) => words.filter((w) => w.beat === beat).map((w) => Math.round(w.s * FPS));
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
export const END_CARD = B(12, "follow") - 2;
/** KB-30 serial: the end pill reads FOLLOW FOR / PART 2 (no Comment CTA on a cliffhanger part) */
export const CTA_LABEL = "FOLLOW FOR";
export const CTA_WORD = "PART 2";
export const KEY_WORDS = ["touch", "missing", "sun", "syamantaka", "bright", "gold", "locked", "king", "no", "never", "killed", "jewel", "find", "horse", "prasena", "lion", "footprints", "huge", "cave", "alone", "enormous", "breathe"];
export const TOTAL = VOICE_END + 75; // the PART 2 card holds 2.5 s after the last word (KB-30)
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const TOUCH = L(1, "touch"), RIGHT = L(1, "right"), MISSING = L(1, "missing");
export const SATRAJIT = L(2, "satrajit"), SUNGOD = L(2, "sun"), SYAM = L(2, "syamantaka"), BRIGHT = L(2, "bright"), DWARKA = L(2, "dwarka");
export const GOLDW = L(3, "gold"), NIGHT = L(3, "night"), LOCKED = L(3, "locked");
export const KRISHNA4 = L(4, "krishna"), KING = L(4, "king"), SAID4 = L(4, "said");
export const WEEK = L(5, "week"), TIED = L(5, "tied"), RODE = L(5, "rode"), HUNT = L(5, "hunt");
export const NEVER = L(6, "never"), BACK = L(6, "back");
export const CITY = L(7, "city"), KILLED = L(7, "killed"), JEWEL7 = L(7, "jewel");
export const LOOKED = L(8, "looked"), ARGUE = L(8, "argue"), FIND = L(8, "find");
export const FOLLOWED = L(9, "followed"), HORSE = L(9, "horse"), THEN9 = L(9, "then", 1), PRASENA9 = L(9, "prasena", 2), LION = L(9, "lion");
export const FOOTPRINTS = L(10, "footprints"), HUGE = L(10, "huge"), BIGGER = L(10, "bigger"), CAVE = L(10, "cave");
export const WAITW = L(11, "wait"), ALONE = L(11, "alone"), DEEP = L(11, "deep"), ENORMOUS = L(11, "enormous"), BREATHE = L(11, "breathe");
export const FOLLOW = L(12, "follow");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number }?][] = [
  ["hook", 0, "night", "court", { sunAz: -40, sunEl: 35 }],
  ["sun", LS(2) - 3, "day", "court", { sunAz: 60, sunEl: 50 }],
  ["gold", LS(3) - 3, "golden", "court", { sunAz: 40, sunEl: 12 }],
  ["ask", LS(4) - 3, "day", "court", { sunAz: 80, sunEl: 45 }],
  ["ride", LS(5) - 3, "golden", "forest", { sunAz: 30, sunEl: 10 }],
  ["never", LS(6) - 3, "golden", "forest", { sunAz: 10, sunEl: 4 }],
  ["blame", LS(7) - 3, "day", "court", { sunAz: 100, sunEl: 40 }],
  ["find", LS(8) - 3, "day", "court", { sunAz: 60, sunEl: 40 }],
  ["trail", LS(9) - 3, "golden", "forest", { sunAz: 30, sunEl: 10 }],
  ["prints", LS(10) - 3, "golden", "forest", { sunAz: 20, sunEl: 6 }],
  ["cave", LS(11) - 3, "night", "forest", { sunAz: -40, sunEl: 30 }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
export const FLASH_AT = SYAM;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = 99;
export const XFADE: Record<number, number> = { [SH.ride]: 10, [SH.never]: 10, [SH.cave]: 12 };
export const blackoutAt = (_f: number) => 0;
export const POOL: Record<number, [number, number, number, number]> = { [SH.hook]: [JEWEL_AT[0], JEWEL_AT[1], JEWEL_AT[2], 2.4] };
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

// ---------------- state (pure functions of shot + frame) ----------------
/** the jewel: on its stand (hook: gone from "missing"), on Satrajit's chest (sun, ask, blame), on Prasena (ride) */
export const jewelOn = (id: number, f: number): "stand" | "satrajit" | "prasena" | "none" =>
  id === SH.hook ? (f < MISSING ? "stand" : "none") : id === SH.sun || id === SH.ask ? "satrajit" : id === SH.gold ? "stand" : id === SH.ride ? "prasena" : "none";
/** gold piling up beside the stand on "gold" */
export const goldAt = (id: number, f: number) => (id === SH.gold ? smooth((f - GOLDW) / 20) : 0);
/** the breath from the cave: a slow pulse from "enormous" */
export const breathAt = (id: number, f: number) => (id === SH.cave && f >= ENORMOUS - 6 ? 0.5 - 0.5 * Math.cos(((f - ENORMOUS + 6) / 42) * Math.PI * 2) : 0);
/** footprints appear one by one from "footprints" (prints shot) and stay in the cave shot */
export const printsAt = (id: number, f: number) => (id === SH.prints ? clamp01((f - FOOTPRINTS + 4) / 50) : id === SH.cave ? 1 : 0);

// ---------------- marks ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const ct = (x: number, y: number, z: number): V3 => at("court", x, y, z);
const fo = (x: number, y: number, z: number): V3 => at("forest", x, y, z);
export const AT = {
  /** I, the narrator: a young servant */
  me: ct(-1.6, 0, -2.6), satrajit: ct(0.6, 0, -2.4), satSeat: ct(RANA_SEAT[0], 0.35, RANA_SEAT[2]), krishna: ct(-1.2, 0, 0.6),
  crowd: [ct(-4.4, 0, -1.0), ct(-5.4, 0, 0.8), ct(-3.6, 0, 2.2), ct(3.4, 0, 1.6), ct(4.6, 0, 0.0), ct(2.6, 0, 3.0)] as V3[],
  street: [ct(-3.2, 0, 1.6), ct(-2.2, 0, 3.2), ct(2.4, 0, 2.6), ct(3.4, 0, 1.0)] as V3[],
  prasenaRide: fo(-6, 0, 4.0), prasenaGo: fo(6, 0, -8.0),
  prasena: fo(PRASENA_AT[0], 0, PRASENA_AT[2]), horse: fo(HORSE_AT[0], 0, HORSE_AT[2]), lion: fo(LION_AT[0], 0, LION_AT[2]),
  meForest: fo(-1.4, 0, 4.4), krishnaForest: fo(0.4, 0, 3.8), townsfolk: [fo(-2.6, 0, 5.4), fo(1.8, 0, 5.2)] as V3[],
  cave: fo(CAVE_AT[0], 0, CAVE_AT[2]), caveDoor: fo(CAVE_AT[0], 0, CAVE_AT[2] + 6.4),
};
/** Prasena rides out through the forest on "rode" */
export const rideAt = (f: number): V3 => { const u = clamp01((f - RODE) / 50); return [AT.prasenaRide[0] + (AT.prasenaGo[0] - AT.prasenaRide[0]) * u, 0, AT.prasenaRide[2] + (AT.prasenaGo[2] - AT.prasenaRide[2]) * u]; };
/** Krishna walks into the cave from "alone": from the door into the dark */
export const caveWalkAt = (f: number): V3 => { const u = clamp01((f - ALONE + 10) / 40); return [AT.caveDoor[0], 0, AT.caveDoor[2] + 2.0 - 4.4 * u]; };
void MEERA_AT; void TULSI; void MURTI; void FOREST_TREES; void COURT; void fo;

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
const JW: V3 = [JEWEL_AT[0], JEWEL_AT[1], JEWEL_AT[2]], ME = AT.me, SA = AT.satrajit, KR = AT.krishna, CV = AT.caveDoor;
const CAMS: Record<number, Key[]> = {
  // HOOK: night, close on the glowing jewel on its stand (the rule: nobody touches it) -> on "right now": the boy's
  // face -> cut "missing": the stand, empty
  [SH.hook]: [
    { f: 0, s: rail([
      { f: 0, pos: add(JW, [0.3, 0.35, 1.5]), look: JW, fov: 30, roll: R(-5) },
      { f: RIGHT - 2, pos: add(JW, [0.2, 0.3, 1.2]), look: JW, fov: 28, roll: R(3) },
    ]) },
    { f: RIGHT, cut: true, s: rail([
      { f: RIGHT, pos: add(ME, [0.5, 1.2, 2.0]), look: eye(ME, 1.05), fov: 38, roll: R(4) },
      { f: MISSING - 2, pos: add(ME, [0.4, 1.2, 1.8]), look: eye(ME, 1.05), fov: 36, roll: R(-2) },
    ]) },
    { f: MISSING, cut: true, s: rail([
      { f: MISSING, pos: add(JW, [0.0, 0.5, 2.6]), look: add(JW, [0, -0.1, 0]), fov: 36, roll: R(0) },
      { f: S1("hook"), pos: add(JW, [0.0, 0.45, 2.2]), look: add(JW, [0, -0.1, 0]), fov: 34, roll: R(-3) },
    ]) },
  ],
  // SUN: Satrajit walking his courtyard wearing the blazing jewel; people shield their eyes
  [SH.sun]: [{ f: S0("sun"), s: rail([
    { f: S0("sun"), pos: add(SA, [-0.6, 1.4, 3.0]), look: eye(SA, 1.4), fov: 40, roll: R(-3) },
    { f: BRIGHT, ease: true, pos: add(SA, [0.4, 1.2, 2.2]), look: add(SA, [0.05, 1.25, 0]), fov: 34, roll: R(3) },
    { f: DWARKA, ease: true, pos: ct(0.0, 2.6, 8.4), look: ct(0, 1.2, -1.0), fov: 50, roll: R(-2) },
    { f: S1("sun"), pos: ct(0.0, 2.4, 7.6), look: ct(0, 1.2, -1.0), fov: 50, roll: R(-1) },
  ]) }],
  // GOLD: the jewel on its stand making gold; the pile grows; at night he locks it away
  [SH.gold]: [{ f: S0("gold"), s: rail([
    { f: S0("gold"), pos: add(JW, [1.4, 0.8, 3.2]), look: add(JW, [0, -0.3, 0]), fov: 40, roll: R(3) },
    { f: S1("gold"), pos: add(JW, [0.9, 0.6, 2.4]), look: add(JW, [0, -0.3, 0]), fov: 38, roll: R(-2) },
  ]) }],
  // ASK: Krishna asks kindly; Satrajit folds his arms: no
  [SH.ask]: [{ f: S0("ask"), s: rail([
    { f: S0("ask"), pos: ct(-0.3, 1.5, 4.2), look: ct(-0.3, 1.2, -0.9), fov: 44, roll: R(2) },
    { f: SAID4, ease: true, pos: add(SA, [0.4, 1.4, 2.2]), look: eye(SA, 1.45), fov: 36, roll: R(-3) },
    { f: S1("ask"), pos: add(SA, [0.3, 1.4, 1.9]), look: eye(SA, 1.45), fov: 34, roll: R(-4) },
  ]) }],
  // RIDE: Prasena gallops out through the golden forest, the jewel flashing
  [SH.ride]: [{ f: S0("ride"), s: (f) => { const p = rideAt(f); return { pos: add(p, [-2.2, 1.6, 6.0]), look: add(p, [1.2, 1.5, 0]), fov: 44, roll: R(-3 + 2 * Math.sin(f * 0.2)) }; } }],
  // NEVER: the empty trail at sunset; nobody comes; a slow push
  [SH.never]: [{ f: S0("never"), s: rail([
    { f: S0("never"), pos: fo(0, 1.0, 9.0), look: fo(0, 1.2, -6.0), fov: 44, roll: R(0) },
    { f: S1("never"), pos: fo(0, 1.0, 7.6), look: fo(0, 1.2, -6.0), fov: 42, roll: R(1) },
  ]) }],
  // BLAME: Satrajit points at Krishna in front of the whole city -> everyone turns
  [SH.blame]: [{ f: S0("blame"), s: rail([
    { f: S0("blame"), pos: add(SA, [0.6, 1.6, 2.6]), look: eye(SA, 1.4), fov: 38, roll: R(-4) },
    { f: KILLED, ease: true, pos: ct(1.2, 2.2, 7.6), look: ct(-0.4, 1.2, -0.6), fov: 50, roll: R(3) },
    { f: S1("blame"), pos: ct(1.0, 2.1, 7.0), look: ct(-0.4, 1.2, -0.6), fov: 50, roll: R(4) },
  ]) }],
  // FIND: the crowd stares at Krishna; he does not argue; in on his calm face: "Then I will find it."
  [SH.find]: [{ f: S0("find"), s: rail([
    { f: S0("find"), pos: add(KR, [1.6, 1.6, 3.6]), look: eye(KR, 1.3), fov: 44, roll: R(2) },
    { f: FIND - 4, ease: true, pos: add(KR, [0.4, 1.5, 2.2]), look: eye(KR, 1.5), fov: 36, roll: R(-2) },
    { f: S1("find"), pos: add(KR, [0.3, 1.5, 1.9]), look: eye(KR, 1.5), fov: 34, roll: R(-3) },
  ]) }],
  // TRAIL: following Krishna into the forest: the horse, then Prasena, then the lion
  [SH.trail]: [{ f: S0("trail"), s: rail([
    { f: S0("trail"), pos: fo(-0.4, 1.6, 9.0), look: fo(0, 1.2, 2.0), fov: 46, roll: R(-2) },
    { f: HORSE, ease: true, pos: add(AT.horse, [1.4, 2.8, 4.8]), look: add(AT.horse, [0.4, 0.3, 0]), fov: 44, roll: R(3) },
    { f: PRASENA9, ease: true, pos: add(AT.prasena, [0.8, 2.8, 4.6]), look: add(AT.prasena, [0, 0.3, 0]), fov: 44, roll: R(-3) },
    { f: LION, ease: true, pos: add(AT.lion, [-0.8, 2.8, 4.8]), look: add(AT.lion, [0, 0.3, 0]), fov: 44, roll: R(3) },
    { f: S1("trail"), pos: add(AT.lion, [-0.8, 2.8, 4.6]), look: add(AT.lion, [0, 0.3, 0]), fov: 44, roll: R(4) },
  ]) }],
  // PRINTS: low along the giant footprints, which lead to the black cave mouth
  [SH.prints]: [{ f: S0("prints"), s: rail([
    { f: S0("prints"), pos: fo(0.6, 1.0, 2.6), look: fo(0, 0.0, -2.6), fov: 44, roll: R(-3) },
    { f: CAVE, ease: true, pos: fo(0.4, 1.4, 1.6), look: fo(0, 1.6, -8.0), fov: 46, roll: R(2) },
    { f: S1("prints"), pos: fo(0.3, 1.4, 1.2), look: fo(0, 1.6, -8.0), fov: 46, roll: R(3) },
  ]) }],
  // CAVE: night: Krishna walks into the dark alone; the lens creeps toward the black mouth; the breath
  [SH.cave]: [{ f: S0("cave"), s: rail([
    { f: S0("cave"), pos: add(CV, [0.8, 1.4, 6.4]), look: add(CV, [0, 1.6, -2.0]), fov: 44, roll: R(2) },
    { f: ENORMOUS, ease: true, pos: add(CV, [0.3, 1.5, 3.6]), look: add(CV, [0, 1.8, -3.0]), fov: 42, roll: R(-2) },
    { f: S1("cave"), pos: add(CV, [0.1, 1.6, 1.6]), look: add(CV, [0, 1.8, -4.0]), fov: 40, roll: R(-4) },
  ]) }],
};
const KICKS: number[] = [RIGHT, MISSING, SYAM, BRIGHT, GOLDW, LOCKED, SAID4, RODE, NEVER, KILLED, FIND, HORSE, PRASENA9, LION, FOOTPRINTS, HUGE, CAVE, ALONE, ENORMOUS];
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
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(MISSING, 0.07), pk(SYAM, 0.06), pk(KILLED, 0.07), pk(FOOTPRINTS, 0.05));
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
void O;
