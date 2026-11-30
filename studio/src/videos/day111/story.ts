// Timeline of Day 111 "Krishna swallows the forest fire" (English). Shots are anchored to WORDS of the narration
// (stories/day111/words.json). Formula: paradox hook as fact -> setting -> stakes -> "Wait." turn -> the miracle ->
// "You see," the meaning -> payoff + CTA that loops into the hook. Atmosphere (clouds + particles): atmoscfg.ts.
import type { LightName } from "./lights";
import WORDS from "../../../stories/day111/words.json";
import { V3, SetName, at, O, HUDDLE, RING_R, COWS, TREES, BANYAN, GRASS } from "./layout";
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
export const QUOTED: Record<number, number> = {};
export const speakAt = (beat: number, f: number) => (QUOTED[beat] !== undefined && f >= QUOTED[beat] - 2 ? talkAt(beat, f) : 0);
export const wordFrames = (beat: number) => words.filter((w) => w.beat === beat).map((w) => Math.round(w.s * FPS));
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
export const END_CARD = B(8, "comment") - 2;
/** the CTA pill and the red caption words */
export const CTA_WORD = "GOPALA";
export const KEY_WORDS = ["swallowed", "fire", "breath", "stay", "eyes", "caught", "flames", "smoke", "save", "wait", "close", "closed", "drank", "safe", "trust", "shut", "gopala"];
export const TOTAL = VOICE_END + 12;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const SWALLOWED = L(1, "swallowed"), BREATH = L(1, "breath"), STAY = L(1, "stay"), EYES1 = L(1, "eyes");
export const AFTERNOON = L(2, "afternoon"), COWS2 = L(2, "cows"), GRASSW = L(2, "grass");
export const RAN = L(3, "ran"), WIND = L(3, "wind"), CAUGHT = L(3, "caught"), FIRE3 = L(3, "fire");
export const FLAMES = L(4, "flames"), SMOKE = L(4, "smoke"), CRIED = L(4, "cried"), SAVE = L(4, "save");
export const WAIT = L(5, "wait"), CLOSE5 = L(5, "close");
export const CLOSED = L(6, "closed"), OPENED = L(6, "opened"), DRANK = L(6, "drank"), LOOKED = L(6, "looked"), SAFE = L(6, "safe"), BANYANW = L(6, "banyan");
export const SEE = L(7, "see"), TRUST = L(7, "trust"), SHUT = L(7, "shut");
export const CLOSE8 = L(8, "close"), COMMENT = L(8, "comment");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number }?][] = [
  ["hook", 0, "golden", "meadow", { sunAz: 30, sunEl: 10 }],
  ["graze", LS(2) - 3, "day", "meadow", { sunAz: 80, sunEl: 50 }],
  ["run", LS(3) - 3, "day", "meadow", { sunAz: 100, sunEl: 45 }],
  ["trapped", LS(4) - 3, "golden", "meadow", { sunAz: 20, sunEl: 8 }],
  ["wait", LS(5) - 3, "golden", "meadow", { sunAz: 20, sunEl: 8 }],
  ["drink", LS(6) - 3, "golden", "meadow", { sunAz: 20, sunEl: 8 }],
  ["safe", LOOKED - 3, "day", "banyan", { sunAz: 60, sunEl: 40 }],
  ["see", LS(7) - 3, "golden", "banyan", { sunAz: 30, sunEl: 10 }],
  ["end", LS(8) - 3, "golden", "banyan", { sunAz: 30, sunEl: 10 }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
export const FLASH_AT = LOOKED;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = SH.end;
export const XFADE: Record<number, number> = { [SH.see]: 8 };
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

// ---------------- the fire (pure functions of shot + frame) ----------------
/** how big the ring of fire is, 0..1 (it catches on "caught", rages, then is drunk from "drank") */
export const fireAt = (id: number, f: number) =>
  id === SH.hook ? 0.75 : id === SH.run ? smooth((f - CAUGHT) / 18) : id === SH.trapped || id === SH.wait ? 1 : id === SH.drink ? 1 - smooth((f - DRANK) / 26) : 0;
/** is the fire streaming into Krishna's mouth */
export const drinking = (id: number, f: number) => id === SH.hook || (id === SH.drink && f >= DRANK - 2 && f < DRANK + 26);
/** the boys' eyes are shut (the hook, from "closed" until they look, and in the trust beat) */
export const eyesShut = (id: number, f: number) => id === SH.hook || (id === SH.drink && f >= CLOSED) || (id === SH.safe && f < LOOKED + 8) || (id === SH.see && f < TRUST + 30);

// ---------------- marks ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const md = (x: number, y: number, z: number): V3 => at("meadow", x, y, z);
const bn = (x: number, y: number, z: number): V3 => at("banyan", x, y, z);
export const AT = {
  krishna: md(HUDDLE[0], 0, HUDDLE[2] + 1.0),
  boys: [md(-1.3, 0, HUDDLE[2] - 0.3), md(-0.5, 0, HUDDLE[2] - 1.0), md(0.7, 0, HUDDLE[2] - 0.9), md(1.4, 0, HUDDLE[2] - 0.2)] as V3[],
  bKrishna: bn(0.2, 0, -1.4), bBoys: [bn(-1.6, 0, -2.0), bn(-0.7, 0, -2.6), bn(1.0, 0, -2.5), bn(1.8, 0, -1.8)] as V3[],
  /** the boys running after the cows in "run" (from, to) */
  runFrom: [md(-2.4, 0, 3.0), md(-1.2, 0, 3.6), md(0.6, 0, 3.4), md(1.8, 0, 3.0)] as V3[],
};
export const RING = RING_R; export const COWS_AT = COWS;
void TREES; void BANYAN; void GRASS;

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

const KR = AT.krishna, HU: V3 = [HUDDLE[0], 0, HUDDLE[2]], BK = AT.bKrishna;
const CAMS: Record<number, Key[]> = {
  // HOOK: the fire streaming into his mouth (low, fire behind) -> cut "breath": wide on the ring -> cut "stay": the boys,
  // eyes shut
  [SH.hook]: [
    { f: 0, s: rail([
      { f: 0, pos: add(KR, [0.9, 0.9, 2.6]), look: eye(KR, 1.05), fov: 42, roll: R(-6) },
      { f: BREATH - 2, pos: add(KR, [0.6, 0.95, 2.2]), look: eye(KR, 1.05), fov: 38, roll: R(3) },
    ]) },
    { f: BREATH, cut: true, s: rail([
      { f: BREATH, pos: add(HU, [1.0, 5.6, 8.0]), look: add(HU, [0, 0.3, 0]), fov: 48, roll: R(3) },
      { f: STAY, pos: add(HU, [0.8, 5.0, 7.2]), look: add(HU, [0, 0.4, 0]), fov: 46, roll: R(-2) },
    ]) },
    { f: STAY, cut: true, s: rail([
      { f: STAY, pos: add(AT.boys[0], [-1.2, 1.1, 2.0]), look: add(AT.boys[0], [0.6, 1.0, -0.3]), fov: 40, roll: R(-4) },
      { f: S1("hook"), pos: add(AT.boys[0], [-1.0, 1.1, 1.8]), look: add(AT.boys[0], [0.6, 1.0, -0.3]), fov: 38, roll: R(3) },
    ]) },
  ],
  // GRAZE: crane down over the golden grass, the cows wading in
  [SH.graze]: [{ f: S0("graze"), s: rail([
    { f: S0("graze"), pos: md(2.0, 7.0, 9.0), look: md(0, 0.6, -5.0), fov: 50, roll: R(-3) },
    { f: GRASSW + 4, ease: true, pos: md(1.2, 1.6, 2.6), look: md(-0.4, 0.8, -5.4), fov: 46, roll: R(2) },
    { f: S1("graze"), pos: md(1.1, 1.5, 2.3), look: md(-0.4, 0.8, -5.4), fov: 45, roll: R(3) },
  ]) }],
  // RUN: tracking the boys running into the grass; the wind turns, the fire leaps up behind them
  [SH.run]: [{ f: S0("run"), s: rail([
    { f: S0("run"), pos: md(3.4, 1.4, 5.6), look: md(0, 1.0, 1.0), fov: 46, roll: R(-3) },
    { f: CAUGHT + 4, ease: true, pos: md(2.4, 2.4, 6.4), look: md(0, 1.2, -3.0), fov: 48, roll: R(4) },
    { f: S1("run"), pos: md(2.2, 2.6, 6.6), look: md(0, 1.2, -3.0), fov: 48, roll: R(5) },
  ]) }],
  // TRAPPED: low inside the ring, flames all round, the boys clutching the calves; push on "cried"
  [SH.trapped]: [{ f: S0("trapped"), s: rail([
    { f: S0("trapped"), pos: add(HU, [-2.2, 1.0, 3.2]), look: add(HU, [0.2, 1.0, -0.6]), fov: 46, roll: R(-4) },
    { f: CRIED + 2, ease: true, pos: add(HU, [-0.8, 1.2, 2.8]), look: add(HU, [0, 1.1, -0.7]), fov: 42, roll: R(3) },
    { f: S1("trapped"), pos: add(HU, [-0.7, 1.2, 2.6]), look: add(HU, [0, 1.1, -0.7]), fov: 41, roll: R(4) },
  ]) }],
  // WAIT: in on Krishna, calm in the fire: "Close your eyes."
  [SH.wait]: [{ f: S0("wait"), s: rail([
    { f: S0("wait"), pos: add(KR, [-0.4, 1.3, 2.6]), look: eye(KR, 1.05), fov: 38, roll: R(3) },
    { f: S1("wait"), pos: add(KR, [-0.3, 1.25, 2.1]), look: eye(KR, 1.05), fov: 34, roll: R(-2) },
  ]) }],
  // DRINK: the boys shut their eyes; wide as the fire pours into his mouth and dies
  [SH.drink]: [{ f: S0("drink"), s: rail([
    { f: S0("drink"), pos: add(AT.boys[2], [0.4, 1.0, 2.4]), look: add(AT.boys[2], [-0.2, 0.95, 0]), fov: 40, roll: R(-3) },
    { f: OPENED + 2, ease: true, pos: add(HU, [1.6, 2.4, 6.6]), look: add(HU, [0, 0.9, 0]), fov: 48, roll: R(3) },
    { f: S1("drink"), pos: add(HU, [1.2, 2.2, 6.0]), look: add(HU, [0, 1.0, 0]), fov: 46, roll: R(4) },
  ]) }],
  // SAFE: under the banyan; they open their eyes; rise to the great tree
  [SH.safe]: [{ f: S0("safe"), s: rail([
    { f: S0("safe"), pos: add(BK, [0.2, 1.3, 3.6]), look: add(BK, [-0.2, 1.0, -0.8]), fov: 44, roll: R(-2) },
    { f: S1("safe"), pos: add(BK, [0.4, 3.6, 7.6]), look: add(BK, [0, 2.4, -3.0]), fov: 50, roll: R(2) },
  ]) }],
  // SEE: the boys with their eyes closed, smiling, Krishna among them
  [SH.see]: [{ f: S0("see"), s: rail([
    { f: S0("see"), pos: add(BK, [-1.2, 1.3, 3.4]), look: add(BK, [-0.4, 1.0, -0.8]), fov: 44, roll: R(2) },
    { f: S1("see"), pos: add(BK, [-0.8, 1.3, 2.8]), look: add(BK, [-0.4, 1.0, -0.8]), fov: 42, roll: R(-1) },
  ]) }],
  // END: wide under the banyan, golden; CTA
  [SH.end]: [{ f: S0("end"), s: rail([
    { f: S0("end"), pos: add(BK, [0.2, 1.8, 6.4]), look: add(BK, [0, 1.3, -1.4]), fov: 46, roll: R(2) },
    { f: S1("end"), pos: add(BK, [0.1, 1.7, 5.6]), look: add(BK, [0, 1.35, -1.4]), fov: 46, roll: R(-1) },
  ]) }],
};
const KICKS: number[] = [SWALLOWED, BREATH, STAY, CAUGHT, FIRE3, FLAMES, CRIED, WAIT, CLOSE5, CLOSED, DRANK, LOOKED, TRUST];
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
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(SWALLOWED, 0.06), pk(CAUGHT, 0.06), pk(DRANK, 0.08, 16), pk(LOOKED, 0.07));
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
