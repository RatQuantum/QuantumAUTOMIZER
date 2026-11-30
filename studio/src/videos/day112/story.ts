// Timeline of Day 112 "Yashoda sees the universe" (English). Shots are anchored to WORDS of the narration
// (stories/day112/words.json). Formula: paradox hook as fact -> setting -> stakes -> "Wait." turn -> the miracle ->
// "You see," the meaning -> payoff + CTA that loops into the hook. Atmosphere (clouds + particles): atmoscfg.ts.
import type { LightName } from "./lights";
import WORDS from "../../../stories/day112/words.json";
import { V3, SetName, at, O, HUTS, CHURN, TREES, SUN_AT, MOON_AT, PLANETS, MINI } from "./layout";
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
export const QUOTED: Record<number, number> = { 2: B(2, "mother"), 3: B(3, "did") };
export const speakAt = (beat: number, f: number) => (QUOTED[beat] !== undefined && f >= QUOTED[beat] - 2 ? talkAt(beat, f) : 0);
export const wordFrames = (beat: number) => words.filter((w) => w.beat === beat).map((w) => Math.round(w.s * FPS));
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
export const END_CARD = B(8, "comment") - 2;
/** the CTA pill and the red caption words */
export const CTA_WORD = "YASHODA";
export const KEY_WORDS = ["universe", "stay", "herself", "mud", "open", "lying", "ah", "wait", "stars", "planets", "oceans", "mountains", "sun", "moon", "yashoda", "trembled", "forgot", "hugged", "mother", "god"];
export const TOTAL = VOICE_END + 12;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const LOOKED = L(1, "looked"), MOUTH1 = L(1, "mouth"), UNIVERSE = L(1, "universe"), STAY = L(1, "stay"), HERSELF1 = L(1, "herself");
export const RAN = L(2, "ran"), ATE = L(2, "ate"), MUD2 = L(2, "mud");
export const GRABBED = L(3, "grabbed"), OPEN3 = L(3, "open"), NO = L(3, "no"), LYING = L(3, "lying");
export const OPENED4 = L(4, "opened"), AH = L(4, "ah");
export const WAIT = L(5, "wait"), STARS = L(5, "stars"), OCEANS = L(5, "oceans"), MOUNTAINS = L(5, "mountains"), SUNW = L(5, "sun"), MOONW = L(5, "moon"), GOKUL5 = L(5, "gokul"), YASH5 = L(5, "yashoda");
export const TREMBLED = L(6, "trembled"), WHO = L(6, "who"), SMILED = L(6, "smiled"), FORGOT = L(6, "forgot"), HUGGED = L(6, "hugged");
export const SEE = L(7, "see"), FORGET7 = L(7, "forget"), GOD = L(7, "god");
export const COMMENT = L(8, "comment");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number }?][] = [
  ["hook", 0, "golden", "gokul", { sunAz: 30, sunEl: 10 }],
  ["space1", UNIVERSE - 3, "night", "cosmos", { sunAz: 60, sunEl: 30 }],
  ["boys", LS(2) - 3, "day", "gokul", { sunAz: 80, sunEl: 45 }],
  ["grab", LS(3) - 3, "day", "gokul", { sunAz: 100, sunEl: 45 }],
  ["ah", LS(4) - 3, "day", "gokul", { sunAz: 60, sunEl: 40 }],
  ["space2", LS(5) - 3, "night", "cosmos", { sunAz: 60, sunEl: 30 }],
  ["tremble", LS(6) - 3, "golden", "gokul", { sunAz: 30, sunEl: 10 }],
  ["see", LS(7) - 3, "golden", "gokul", { sunAz: 30, sunEl: 10 }],
  ["end", LS(8) - 3, "golden", "gokul", { sunAz: 30, sunEl: 10 }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
export const FLASH_AT = WAIT;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = SH.end;
export const XFADE: Record<number, number> = { [SH.tremble]: 10 };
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

// ---------------- state (pure functions of shot + frame) ----------------
/** Krishna's mouth: open from "open" (line 3 he refuses, shut) to "ah", wide in the hook */
export const mouthOpen = (id: number, f: number) => (id === SH.hook && f >= LOOKED) || (id === SH.ah && f >= OPENED4);
/** the mud smear on his lips (lines 2-4) */
export const muddy = (id: number) => id === SH.boys || id === SH.grab;
/** the universe spins slowly; the planets turn */
export const spinAt = (f: number) => f / 30;

// ---------------- marks ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const gk = (x: number, y: number, z: number): V3 => at("gokul", x, y, z);
const cs = (x: number, y: number, z: number): V3 => at("cosmos", x, y, z);
export const AT = {
  yashoda: gk(-0.6, 0, -1.2), krishna: gk(0.5, 0, -1.0),
  boys: [gk(2.6, 0, 1.4), gk(3.6, 0, 0.6), gk(1.8, 0, 2.2)] as V3[], boysFrom: [gk(7.0, 0, 3.0), gk(8.0, 0, 2.0), gk(6.4, 0, 4.0)] as V3[],
  mini: cs(MINI[0], MINI[1], MINI[2]),
};
export const SPACE = { sun: cs(SUN_AT[0], SUN_AT[1], SUN_AT[2]), moon: cs(MOON_AT[0], MOON_AT[1], MOON_AT[2]), planets: PLANETS.map((p) => cs(p.p[0], p.p[1], p.p[2])) };
void HUTS; void CHURN; void TREES; void gk;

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

const YA = AT.yashoda, KR = AT.krishna, MN = AT.mini;
/** Krishna's mouth (the kid card's face) */
const MOUTH: V3 = add(KR, [0.02, 1.08, 0.08]);
const CAMS: Record<number, Key[]> = {
  // HOOK: over Krishna's shoulder onto Yashoda peering in -> push into his open mouth (dark) -> (cut to space1)
  [SH.hook]: [
    { f: 0, s: rail([
      { f: 0, pos: add(KR, [0.9, 1.3, 2.2]), look: add(YA, [0.2, 1.4, 0]), fov: 42, roll: R(-5) },
      { f: MOUTH1 - 2, ease: true, pos: add(KR, [0.5, 1.2, 1.6]), look: add(MOUTH, [0, 0, 0]), fov: 38, roll: R(3) },
      { f: S1("hook"), pos: add(MOUTH, [0.0, 0.02, 0.35]), look: MOUTH, fov: 30, roll: R(8) },
    ]) },
  ],
  // SPACE1: burst out among the stars and planets -> cut "stay": the tiny Gokul floating, a tiny Yashoda on it
  [SH.space1]: [
    { f: S0("space1"), s: rail([
      { f: S0("space1"), pos: cs(0, 2, 18), look: cs(0, 1, -20), fov: 60, roll: R(-10) },
      { f: STAY - 2, pos: cs(1.5, 1.4, 4), look: cs(2, 2, -20), fov: 56, roll: R(6) },
    ]) },
    { f: STAY, cut: true, s: rail([
      { f: STAY, pos: add(MN, [0.6, 0.7, 2.6]), look: add(MN, [0, 0.25, 0]), fov: 40, roll: R(4) },
      { f: S1("space1"), pos: add(MN, [0.4, 0.6, 2.1]), look: add(MN, [0, 0.25, 0]), fov: 36, roll: R(-3) },
    ]) },
  ],
  // BOYS: the boys running in to Yashoda at the churn: "Krishna ate mud!"
  [SH.boys]: [{ f: S0("boys"), s: rail([
    { f: S0("boys"), pos: gk(3.0, 1.8, 6.6), look: gk(1.6, 1.0, 0.4), fov: 48, roll: R(-3) },
    { f: MUD2 + 2, ease: true, pos: add(KR, [0.6, 1.2, 2.4]), look: eye(KR, 1.05), fov: 40, roll: R(3) },
    { f: S1("boys"), pos: add(KR, [0.5, 1.2, 2.2]), look: eye(KR, 1.05), fov: 38, roll: R(4) },
  ]) }],
  // GRAB: two-shot, she grabs his hand; he shakes his head
  [SH.grab]: [{ f: S0("grab"), s: rail([
    { f: S0("grab"), pos: gk(0.0, 1.5, 3.4), look: gk(0.0, 1.15, -1.1), fov: 44, roll: R(2) },
    { f: S1("grab"), pos: gk(0.1, 1.4, 2.8), look: gk(0.1, 1.15, -1.1), fov: 42, roll: R(-2) },
  ]) }],
  // AH: tight on his face as he opens his mouth; push in
  [SH.ah]: [{ f: S0("ah"), s: rail([
    { f: S0("ah"), pos: add(MOUTH, [0.3, 0.1, 1.3]), look: MOUTH, fov: 36, roll: R(-3) },
    { f: S1("ah"), pos: add(MOUTH, [0.05, 0.02, 0.45]), look: MOUTH, fov: 30, roll: R(5) },
  ]) }],
  // SPACE2: a fly-through naming each wonder: stars, a ringed planet, the ocean planet, the mountain planet, the sun and
  // the moon; then down to the tiny Gokul and the tiny Yashoda
  [SH.space2]: [{ f: S0("space2"), s: rail([
    { f: S0("space2"), pos: cs(0, 3, 22), look: cs(0, 2, 0), fov: 58, roll: R(-6) },
    { f: OCEANS, pos: add(SPACE.planets[1], [4, 2, 9]), look: SPACE.planets[1], fov: 50, roll: R(4) },
    { f: MOUNTAINS, pos: add(SPACE.planets[2], [-4, 2, 8]), look: SPACE.planets[2], fov: 50, roll: R(-4) },
    { f: SUNW, pos: cs(2, 6, -20), look: SPACE.sun, fov: 54, roll: R(3) },
    { f: GOKUL5, ease: true, pos: add(MN, [0.8, 1.4, 4.4]), look: add(MN, [0, 0.2, 0]), fov: 44, roll: R(-2) },
    { f: YASH5 + 4, ease: true, pos: add(MN, [0.3, 0.5, 1.6]), look: add(MN, [0.1, 0.3, 0]), fov: 34, roll: R(3) },
    { f: S1("space2"), pos: add(MN, [0.25, 0.45, 1.4]), look: add(MN, [0.1, 0.3, 0]), fov: 33, roll: R(4) },
  ]) }],
  // TREMBLE: on Yashoda shaking; "smiled": his smile; "forgot" sparkle; "hugged": wide hug
  [SH.tremble]: [{ f: S0("tremble"), s: rail([
    { f: S0("tremble"), pos: add(YA, [-0.4, 1.5, 2.2]), look: eye(YA, 1.4), fov: 38, roll: R(4) },
    { f: SMILED, ease: true, pos: add(KR, [0.4, 1.2, 2.0]), look: eye(KR, 1.05), fov: 36, roll: R(-3) },
    { f: HUGGED, ease: true, pos: gk(0.0, 1.6, 3.6), look: gk(0.0, 1.1, -1.1), fov: 44, roll: R(2) },
    { f: S1("tremble"), pos: gk(0.0, 1.6, 3.3), look: gk(0.0, 1.1, -1.1), fov: 43, roll: R(3) },
  ]) }],
  // SEE: a slow push on the hug
  [SH.see]: [{ f: S0("see"), s: rail([
    { f: S0("see"), pos: gk(0.6, 1.5, 3.6), look: gk(0.0, 1.15, -1.1), fov: 42, roll: R(-2) },
    { f: S1("see"), pos: gk(0.4, 1.4, 2.8), look: gk(0.0, 1.15, -1.1), fov: 40, roll: R(1) },
  ]) }],
  // END: the courtyard at dusk; CTA
  [SH.end]: [{ f: S0("end"), s: rail([
    { f: S0("end"), pos: gk(0.2, 2.0, 6.4), look: gk(0.0, 1.2, -1.4), fov: 46, roll: R(2) },
    { f: S1("end"), pos: gk(0.1, 1.9, 5.6), look: gk(0.0, 1.25, -1.4), fov: 46, roll: R(-1) },
  ]) }],
};
const KICKS: number[] = [LOOKED, UNIVERSE, STAY, MUD2, GRABBED, NO, AH, WAIT, STARS, SUNW, YASH5, TREMBLED, SMILED, HUGGED];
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
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(MOUTH1, 0.08, 14), pk(UNIVERSE, 0.08), pk(AH, 0.07), pk(WAIT, 0.08));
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
