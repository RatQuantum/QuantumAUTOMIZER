// Timeline of Day 106 "Draupadi's one grain" (English). Shots are anchored to WORDS of the narration
// (stories/day106/words.json): B(line, prefix) finds a word inside one script line, so a new words.json from the real
// take re-times the whole film. Script formula (cartoon-3d-short STORYTELLING): paradox hook stated as fact -> setting
// -> escalation -> stakes -> "Wait" mystery -> "You see," mechanism -> ironic payoff + CTA that loops into the hook.
// Camera grammar (motion-camera.md): every phrase's picture lands ON its word with ease-out bursts and settling holds;
// KB-27 (our own data beats the reference): the hook gets 4 framings in its first 4 s, impacts kick the lens.
import type { LightName } from "./lights";
import WORDS from "../../../stories/day106/words.json";
import { V3, SetName, at, O, HUT, HEARTH, RIM, PATH, MAP_HUT, MAP_RIVER } from "./layout";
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
/** quoted speech: only the part of the line inside the quotes moves the speaker's mouth */
export const QUOTED: Record<number, number> = { 3: B(3, "feed"), 5: B(5, "i'm") };
export const speakAt = (beat: number, f: number) => (QUOTED[beat] !== undefined && f >= QUOTED[beat] - 2 ? talkAt(beat, f) : 0);
export const wordFrames = (beat: number) => words.filter((w) => w.beat === beat).map((w) => Math.round(w.s * FPS));
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
/** the CTA holds a beat after the last word ("Because"), then the cut back to the hook makes the loop */
export const END_CARD = B(8, "comment") - 2;
export const CTA_WORD = "ANNAM";
export const KEY_WORDS = ["one", "thousand", "how", "stay", "empty", "curse", "wait", "hungry", "grain", "full", "ran", "heart", "world", "waste", "annam"];
export const TOTAL = VOICE_END + 12;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const THOUSAND = L(1, "thousand"), HUNGRY = L(1, "hungry"), HOW = L(1, "how"), STAY = L(1, "stay"), POTW = L(1, "pot");
export const MAGIC = L(2, "magic"), EVERY = L(2, "everyone"), ONLY = L(2, "only"), DATE = L(2, "draupadi");
export const ANGRY = L(3, "angry"), ARRIVED = L(3, "arrived"), DISC = L(3, "disciples"), FEED = L(3, "feed");
export const EMPTY = L(4, "empty"), CURSE = L(4, "curse"), BURN = L(4, "burn"), PRAY = L(4, "prayed");
export const WAIT = L(5, "wait"), CAME = L(5, "came"), HUNGRY2 = L(5, "hungry"), FOOD = L(5, "food");
export const FOUND = L(6, "found"), STUCK = L(6, "stuck"), ATE = L(6, "ate"), BUT = L(6, "but"), FULL = L(6, "full"), RAN = L(6, "ran");
export const SEE = L(7, "see"), HEART = L(7, "heart"), FULL2 = L(7, "full"), WORLD = L(7, "world");
export const WASTE = L(8, "waste"), SINGLE = L(8, "single"), COMMENT = L(8, "comment");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number; inside?: boolean }?][] = [
  ["hook", 0, "day", "river", { sunAz: 70, sunEl: 40 }],
  ["grain", HOW, "golden", "ashram", { sunAz: 40, sunEl: 12 }],
  ["forest", LS(2) - 3, "day", "ashram", { sunAz: 80, sunEl: 45 }],
  ["durvasa", LS(3) - 3, "day", "ashram", { sunAz: 110, sunEl: 35 }],
  ["empty", LS(4) - 3, "golden", "ashram", { sunAz: 30, sunEl: 9 }],
  ["pray", PRAY - 3, "night", "ashram", { sunAz: -50, sunEl: 35 }],
  ["krishna", LS(5) - 3, "golden", "ashram", { sunAz: 20, sunEl: 10 }],
  ["eat", LS(6) - 3, "golden", "ashram", { sunAz: 40, sunEl: 12 }],
  ["river", BUT - 3, "day", "river", { sunAz: 80, sunEl: 40 }],
  ["map", LS(7) - 3, "night", "map", { sunAz: 140, sunEl: 35 }],
  ["end", LS(8) - 3, "golden", "ashram", { sunAz: 25, sunEl: 10 }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
/** a white flash on the hook's "How?!" (the cut to the glowing grain) */
export const FLASH_AT = HOW;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = SH.end;
/** hard cuts (KB-27 energy: the hook and every impact); a 8 f dissolve only into the prayer and the explanation */
export const XFADE: Record<number, number> = { [SH.pray]: 8, [SH.map]: 8 };
export const blackoutAt = (_f: number) => 0;
/** light pool per shot: world centre [x, y, z] + radius (m) */
export const POOL: Record<number, [number, number, number, number]> = {
  [SH.grain]: [RIM[0], RIM[1], RIM[2], 1.2], [SH.pray]: [HEARTH[0] - 0.7, 1.3, HEARTH[2] + 0.5, 2.4], [SH.eat]: [RIM[0], RIM[1] + 0.4, RIM[2], 1.8],
};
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

// ---------------- moving props ----------------
/** the hearth fire: burns until the pot is shown empty, then low embers; back up when Krishna smiles at the end */
export const fireAt = (f: number) => (f < EMPTY ? 1 : f < S0("end") ? 0.25 : 0.8);
/** the pot is full (rice heaped) until Draupadi has eaten (end of line 2), empty after; full again at the end */
export const potFull = (id: number, f: number) => id === SH.forest ? f < DATE + 14 : id === SH.end;
/** the grain on the rim: glowing from the hook's "How" on; gone once Krishna eats it */
export const grainOn = (id: number, f: number) => id !== SH.forest && id !== SH.durvasa && !(id === SH.eat && f >= ATE + 4) && id !== SH.end;
/** the map line drawn 0..1 (from "heart" to the first "full") and the tiny sages lighting up gold */
export const lineAt = (f: number) => smooth((f - HEART) / Math.max(10, FULL2 - HEART));
export const dotsAt = (f: number) => smooth((f - FULL2) / 14);

// ---------------- marks ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const as = (x: number, y: number, z: number): V3 => at("ashram", x, y, z);
const rv = (x: number, y: number, z: number): V3 => at("river", x, y, z);
const mp = (x: number, y: number, z: number): V3 => at("map", x, y, z);
export const AT = {
  draupadi: as(HEARTH[0] - 0.85, 0, HEARTH[2] + 0.55),
  krishna: as(HEARTH[0] + 0.95, 0, HEARTH[2] + 0.5),
  durvasaIn: as(PATH.x0 + 1.6, 0, PATH.z + 0.1),
  durvasaRiver: rv(0.2, 0, 1.0),
  pandavas: [as(-2.9, 0, -0.35), as(-2.15, 0, -0.55), as(-1.4, 0, -0.35), as(-3.6, 0, -0.8), as(-0.7, 0, -0.6)] as V3[],
  /** the disciples on the river bank: rows staggered in depth (never in a line), the front row nearest the lens */
  sages: Array.from({ length: 18 }, (_, i) => rv(-5.2 + (i % 6) * 2.05 + (Math.floor(i / 6) % 2) * 1.0, 0, -0.6 + Math.floor(i / 6) * 1.25 + 0.2 * Math.sin(i * 2.1))) as V3[],
  /** the disciples following Durvasa along the forest path */
  path: Array.from({ length: 9 }, (_, i) => as(PATH.x0 + 3.4 + i * 1.15, 0, PATH.z + (i % 2 ? 0.45 : -0.35))) as V3[],
};
/** Durvasa walks in along the path from the right on "arrived" */
export const DURVASA_WALK = { a: as(PATH.x0 + 6.5, 0, PATH.z + 0.1), b: AT.durvasaIn, f0: ANGRY - 6, f1: DISC };
/** the sages run off to the right from "ran" */
export const runAt = (p: V3, f: number, i: number): V3 => { const u = Math.max(0, f - RAN - (i % 5) * 2); return [p[0] + 0.0045 * u * u + 0.06 * u, p[1], p[2] + 0.004 * u * (i % 3 - 1)]; };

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
const DR = AT.draupadi, KR = AT.krishna, DV = AT.durvasaRiver, S = AT.sages;
const ashRim: V3 = [...RIM];

const CAMS: Record<number, Key[]> = {
  // HOOK (river, 4 framings in ~3 s, KB-27): a fast drop onto the angry crowd from frame 0 -> cut "thousand": Durvasa's
  // face -> cut "hungry": two hungry sages low -> cut back wide and rising as the line ends
  [SH.hook]: [
    { f: 0, s: rail([
      { f: 0, pos: rv(1.0, 6.2, 9.5), look: rv(0.0, 0.8, -0.2), fov: 54, roll: R(-6) },
      { f: THOUSAND - 2, pos: rv(0.6, 2.7, 6.0), look: rv(0.0, 1.1, 0.2), fov: 46, roll: R(2) },
    ]) },
    { f: THOUSAND, cut: true, s: rail([
      { f: THOUSAND, pos: add(DV, [0.5, 1.75, 2.3]), look: eye(DV, 1.45), fov: 36, roll: R(4) },
      { f: HUNGRY, pos: add(DV, [0.35, 1.7, 1.9]), look: eye(DV, 1.5), fov: 33, roll: R(-2) },
    ]) },
    { f: HUNGRY, cut: true, s: rail([
      { f: HUNGRY, pos: add(S[13], [-0.9, 0.8, 2.6]), look: add(S[13], [0.5, 1.35, 0]), fov: 44, roll: R(-5) },
      { f: HOW, pos: add(S[13], [-0.6, 0.9, 2.2]), look: add(S[13], [0.5, 1.4, 0]), fov: 40, roll: R(3) },
    ]) },
  ],
  // GRAIN (the answer is in the pot): macro on the glowing grain on the rim, then a pull-out to the whole pot on "pot"
  [SH.grain]: [{ f: S0("grain"), s: rail([
    { f: S0("grain"), pos: add(ashRim, [0.25, 0.42, 1.25]), look: add(ashRim, [0, -0.03, 0]), fov: 20, roll: R(6) },
    { f: STAY + 2, ease: true, pos: add(ashRim, [0.18, 0.36, 1.0]), look: ashRim, fov: 17, roll: R(-2) },
    { f: POTW + 2, ease: true, pos: as(HEARTH[0] + 0.6, 1.4, HEARTH[2] + 2.0), look: as(HEARTH[0], 0.65, HEARTH[2]), fov: 40, roll: R(2) },
    { f: S1("grain"), pos: as(HEARTH[0] + 0.55, 1.35, HEARTH[2] + 1.85), look: as(HEARTH[0], 0.65, HEARTH[2]), fov: 39, roll: R(3) },
  ]) }],
  // FOREST: crane down out of the tree crowns into the clearing; the Pandavas eating, Draupadi at the pot; push to her
  [SH.forest]: [{ f: S0("forest"), s: rail([
    { f: S0("forest"), pos: as(1.0, 7.5, 7.5), look: as(-1.2, 2.4, -2.0), fov: 50, roll: R(-3) },
    { f: EVERY + 4, ease: true, pos: as(-0.6, 2.6, 4.6), look: as(-1.4, 1.0, -0.8), fov: 48, roll: R(1) },
    { f: DATE + 2, ease: true, pos: add(DR, [0.6, 1.6, 2.6]), look: eye(DR, 1.3), fov: 40, roll: R(-2) },
    { f: S1("forest"), pos: add(DR, [0.55, 1.6, 2.4]), look: eye(DR, 1.3), fov: 38, roll: R(-1) },
  ]) }],
  // DURVASA: low on the path as the angry sage strides in with his crowd -> whip close on "Feed us"
  [SH.durvasa]: [
    { f: S0("durvasa"), s: rail([
      { f: S0("durvasa"), pos: as(PATH.x0 - 0.4, 0.7, PATH.z + 4.2), look: as(PATH.x0 + 5.0, 1.3, PATH.z), fov: 46, roll: R(-4) },
      { f: DISC + 4, ease: true, pos: as(PATH.x0 - 0.2, 1.1, PATH.z + 3.6), look: as(PATH.x0 + 3.2, 1.4, PATH.z), fov: 44, roll: R(2) },
    ]) },
    { f: FEED, cut: true, s: rail([
      { f: FEED, pos: add(AT.durvasaIn, [-0.7, 1.4, 1.9]), look: eye(AT.durvasaIn, 1.5), fov: 34, roll: R(-5) },
      { f: S1("durvasa"), pos: add(AT.durvasaIn, [-0.55, 1.45, 1.65]), look: eye(AT.durvasaIn, 1.5), fov: 31, roll: R(3) },
    ]) },
  ],
  // EMPTY: low into the empty pot, then up to Draupadi's face; the curse burns behind her on "curse"
  [SH.empty]: [{ f: S0("empty"), s: rail([
    { f: S0("empty"), pos: as(HEARTH[0] + 0.25, 1.35, HEARTH[2] + 0.9), look: as(HEARTH[0], 0.6, HEARTH[2]), fov: 40, roll: R(4) },
    { f: CURSE - 4, ease: true, pos: add(DR, [0.9, 1.5, 2.2]), look: eye(DR, 1.35), fov: 40, roll: R(-3) },
    { f: S1("empty"), pos: add(DR, [0.8, 1.45, 1.9]), look: eye(DR, 1.4), fov: 36, roll: R(-5) },
  ]) }],
  // PRAY: night, the oil lamp; a slow push on Draupadi praying with her eyes shut
  [SH.pray]: [{ f: S0("pray"), s: rail([
    { f: S0("pray"), pos: add(DR, [-0.6, 1.3, 2.6]), look: eye(DR, 1.35), fov: 40, roll: R(2) },
    { f: S1("pray"), pos: add(DR, [-0.4, 1.35, 2.0]), look: eye(DR, 1.4), fov: 37, roll: R(-1) },
  ]) }],
  // KRISHNA: "Wait." a burst of gold; he is there, smiling; push in on "I'm hungry"
  [SH.krishna]: [{ f: S0("krishna"), s: rail([
    { f: S0("krishna"), pos: add(KR, [0.2, 1.1, 3.6]), look: eye(KR, 1.25), fov: 46, roll: R(-4) },
    { f: CAME + 4, ease: true, pos: add(KR, [-0.4, 1.3, 2.8]), look: eye(KR, 1.35), fov: 42, roll: R(2) },
    { f: HUNGRY2 + 2, ease: true, pos: add(KR, [-0.3, 1.5, 2.0]), look: eye(KR, 1.5), fov: 34, roll: R(-2) },
    { f: S1("krishna"), pos: add(KR, [-0.25, 1.5, 1.85]), look: eye(KR, 1.5), fov: 33, roll: R(-3) },
  ]) }],
  // EAT: macro on the one grain stuck to the rim; it flies to Krishna on "ate"
  [SH.eat]: [{ f: S0("eat"), s: rail([
    { f: S0("eat"), pos: add(ashRim, [-0.2, 0.42, 1.25]), look: ashRim, fov: 20, roll: R(-4) },
    { f: STUCK + 4, ease: true, pos: add(ashRim, [-0.15, 0.36, 1.0]), look: ashRim, fov: 17, roll: R(2) },
    { f: ATE + 2, ease: true, pos: add(KR, [-0.5, 1.45, 2.6]), look: eye(KR, 1.3), fov: 40, roll: R(-2) },
    { f: S1("eat"), pos: add(KR, [-0.45, 1.45, 2.4]), look: eye(KR, 1.32), fov: 38, roll: R(2) },
  ]) }],
  // RIVER: the bank: the sages stop mid-bath, rub their bellies (FULL pops), then run off to the right on "ran"
  [SH.river]: [{ f: S0("river"), s: rail([
    { f: S0("river"), pos: rv(-2.2, 2.6, 7.2), look: rv(0.4, 1.0, 0.4), fov: 50, roll: R(4) },
    { f: FULL + 4, ease: true, pos: rv(-1.4, 2.2, 6.2), look: rv(0.4, 1.1, 0.4), fov: 46, roll: R(-2) },
    { f: RAN + 2, ease: true, pos: rv(-0.4, 2.0, 6.0), look: rv(4.0, 1.0, 0.4), fov: 48, roll: R(3) },
    { f: S1("river"), pos: rv(1.6, 2.1, 6.0), look: rv(8.0, 1.0, 0.4), fov: 48, roll: R(4) },
  ]) }],
  // MAP: the toy forest at night: from the tiny hut, follow the golden line to the tiny river; every sage lights up
  [SH.map]: [{ f: S0("map"), s: rail([
    { f: S0("map"), pos: add(MAP_HUT, [2.5, 4.5, 6.0]), look: add(MAP_HUT, [0.5, 1.0, 0]), fov: 46, roll: R(-3) },
    { f: HEART + 2, ease: true, pos: add(MAP_HUT, [1.8, 3.4, 4.6]), look: add(MAP_HUT, [0.6, 1.2, 0]), fov: 42, roll: R(2) },
    { f: FULL2 + 2, ease: true, pos: add(MAP_RIVER, [-1.5, 5.5, 8.5]), look: add(MAP_RIVER, [-1.5, 0.3, 1.2]), fov: 46, roll: R(-2) },
    { f: S1("map"), pos: add(MAP_RIVER, [-1.5, 8.5, 11.5]), look: add(MAP_RIVER, [-1.0, 0.0, 0.8]), fov: 50, roll: R(2) },
  ]) }],
  // END: Krishna and Draupadi by the full pot in the golden light; a slow push for the CTA
  [SH.end]: [{ f: S0("end"), s: rail([
    { f: S0("end"), pos: as(HEARTH[0] + 0.1, 2.3, HEARTH[2] + 6.6), look: as(HEARTH[0], 1.0, HEARTH[2] + 0.4), fov: 44, roll: R(2) },
    { f: S1("end"), pos: as(HEARTH[0] + 0.05, 2.1, HEARTH[2] + 5.6), look: as(HEARTH[0], 1.05, HEARTH[2] + 0.4), fov: 44, roll: R(-1) },
  ]) }],
};
/** a camera kick on every impact (hit-stop feel, KB-27 `shakes`) */
const KICKS: number[] = [THOUSAND, HOW, ANGRY, FEED, EMPTY, CURSE, WAIT, ATE, FULL, RAN, WORLD];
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
/** radial zoom blur: the hook's drop, the cut to the grain, Krishna's arrival, the run */
export const zoomBlurAt = (f: number) => {
  const pk = (f0: number, s: number, len = 12) => (f > f0 - 2 && f < f0 + len ? s * Math.sin((Math.PI * (f - f0 + 2)) / (len + 2)) : 0);
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(HOW, 0.07), pk(WAIT, 0.06), pk(RAN, 0.05, 16));
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
/** macro shots of the grain get a real miniature blur; story shots stay sharp (KB-18) */
export const DOF: Dof[] = [{ f: 0, cInf: 0 }, { f: S0("grain"), cInf: 2, focus: () => ashRim }, { f: S0("forest"), cInf: 0 }, { f: S0("eat"), cInf: 2, focus: () => ashRim },
  { f: ATE + 2, cInf: 0 }, { f: S0("map"), cInf: 3 }, { f: S0("end"), cInf: 0 }];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
export const rideOf = (_id: number, _f: number) => 0;
void O; void HUT; void mp; void BURN; void MAGIC; void ONLY; void ARRIVED; void FOUND; void SEE; void WASTE; void SINGLE; void COMMENT; void FOOD; void STAY;
