// Timeline of Day 110 "Meera's poison cup" (English). Shots are anchored to WORDS of the narration
// (stories/day110/words.json). Formula: paradox hook as fact -> love -> the plot -> the offering -> "Wait." she drinks
// -> the miracle -> "You see," the meaning -> payoff + CTA that loops into the hook. Legend, told as legend (brief).
import type { LightName } from "./lights";
import WORDS from "../../../stories/day110/words.json";
import { V3, SetName, at, O, MEERA_AT, MURTI, TULSI, RANA_SEAT } from "./layout";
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
export const CTA_WORD = "MEERA";
export const KEY_WORDS = ["poison", "smiled", "die", "stay", "cup", "furious", "golden", "lied", "begged", "first", "wait", "drank", "fall", "nectar", "snake", "garland", "takes", "blessing", "meera"];
export const TOTAL = VOICE_END + 12;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const DRANK = L(1, "drank"), POISON1 = L(1, "poison"), SMILED1 = L(1, "smiled"), DIE = L(1, "die"), STAY = L(1, "stay"), CUP1 = L(1, "cup", 2);
export const LOVED = L(2, "loved"), SANG = L(2, "sang"), DANCED = L(2, "danced"), VILLAGE = L(2, "village");
export const FURIOUS = L(3, "furious"), SENT = L(3, "sent"), GOLDEN = L(3, "golden"), LIED = L(3, "lied"), POISON3 = L(3, "poison");
export const BEGGED = L(4, "begged"), KNEW = L(4, "knew"), SMILED4 = L(4, "smiled"), OFFERED = L(4, "offered");
export const WAIT = L(5, "wait"), DRANK5 = L(5, "drank"), COURTW = L(5, "court"), FALL = L(5, "fall");
export const SINGING = L(6, "singing"), NECTAR = L(6, "nectar"), SNAKE = L(6, "snake"), BASKET = L(6, "basket"), GARLAND = L(6, "garland");
export const SEE = L(7, "see"), OFFER7 = L(7, "offer"), TAKES = L(7, "takes"), BLESSING = L(7, "blessing");
export const OFFER8 = L(8, "offer"), COMMENT = L(8, "comment");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number; inside?: boolean }?][] = [
  ["hook", 0, "golden", "court", { sunAz: 30, sunEl: 12 }],
  ["dance", LS(2) - 3, "day", "court", { sunAz: 70, sunEl: 45 }],
  ["rana", LS(3) - 3, "golden", "court", { sunAz: 120, sunEl: 14 }],
  ["maid", LS(4) - 3, "golden", "court", { sunAz: 40, sunEl: 12 }],
  ["drink", LS(5) - 3, "golden", "court", { sunAz: 30, sunEl: 12 }],
  ["court", COURTW - 3, "golden", "court", { sunAz: 140, sunEl: 12 }],
  ["nectar", LS(6) - 3, "golden", "court", { sunAz: 30, sunEl: 12 }],
  ["basket", SNAKE - 3, "golden", "court", { sunAz: 40, sunEl: 12 }],
  ["see", LS(7) - 3, "night", "court", { sunAz: -40, sunEl: 35 }],
  ["end", LS(8) - 3, "golden", "court", { sunAz: 20, sunEl: 10 }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
export const FLASH_AT = NECTAR;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = SH.end;
export const XFADE: Record<number, number> = { [SH.see]: 8 };
export const blackoutAt = (_f: number) => 0;
export const POOL: Record<number, [number, number, number, number]> = { [SH.see]: [MEERA_AT[0], 1.2, MEERA_AT[2] - 1.2, 3.0] };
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

// ---------------- the cup, the basket (pure functions of shot + frame) ----------------
/** 0..1: the cup rises to her lips (the hook and "drank") */
export const sipAt = (id: number, f: number) => {
  const up = (f0: number, hold: number) => { const n = f - f0; return n < 0 ? 0 : n < 6 ? smooth(n / 6) : n < 6 + hold ? 1 : n < 12 + hold ? 1 - smooth((n - 6 - hold) / 6) : 0; };
  return id === SH.hook ? up(DRANK, 18) : id === SH.drink ? up(DRANK5, 22) : 0;
};
/** who holds the cup: the messenger (from "golden" to "begged"), Meera (from her taking it), nobody after "nectar" ends */
export const cupWith = (id: number, f: number): "none" | "messenger" | "meera" =>
  id === SH.hook || id === SH.drink || id === SH.court || id === SH.maid || (id === SH.nectar) ? "meera" : id === SH.rana && f >= GOLDEN ? "messenger" : "none";
/** what is in the cup: green poison until it turns to nectar on "nectar" (the hook shows the gold already from "stay") */
export const nectarAt = (id: number, f: number) => (id === SH.hook ? f >= STAY : id === SH.nectar ? f >= NECTAR : id >= SH.basket);
/** the basket: the lid comes off on "snake", a cobra rises, then on "garland" it is a flower garland */
export const basketOn = (id: number) => id === SH.basket;

// ---------------- marks ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const ct = (x: number, y: number, z: number): V3 => at("court", x, y, z);
export const AT = {
  meera: MEERA_AT, maid: ct(-1.3, 0, -2.0), rana: ct(RANA_SEAT[0], 0.35, RANA_SEAT[2]), messenger: ct(1.6, 0, -1.6),
  courtL: [ct(-4.6, 0, -3.6), ct(-5.4, 0, -1.8), ct(-4.2, 0, 0.0)] as V3[], courtR: [ct(4.2, 0, -3.8), ct(3.6, 0, 0.6)] as V3[],
  basket: ct(0.9, 0, -1.6), murti: MURTI,
};
void TULSI;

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
const ME = AT.meera, RA = AT.rana;
/** the cup in Meera's hand (approx.: in front of her chest, rising to her mouth with sipAt) */
export const cupPos = (id: number, f: number): V3 => add(ME, [0.16, 1.05 + 0.42 * sipAt(id, f), 0.12]);
const CAMS: Record<number, Key[]> = {
  // HOOK: she drinks (close), smiles -> cut "die": the court leaning in -> cut "stay": down into the glowing cup
  [SH.hook]: [
    { f: 0, s: rail([
      { f: 0, pos: add(ME, [0.5, 1.6, 2.6]), look: eye(ME, 1.35), fov: 40, roll: R(-5) },
      { f: DIE - 2, pos: add(ME, [0.3, 1.55, 2.2]), look: eye(ME, 1.4), fov: 36, roll: R(3) },
    ]) },
    { f: DIE, cut: true, s: rail([
      { f: DIE, pos: ct(-0.6, 2.4, 5.6), look: ct(0.6, 1.1, -2.0), fov: 50, roll: R(3) },
      { f: STAY, pos: ct(-0.4, 2.2, 5.0), look: ct(0.6, 1.1, -2.0), fov: 48, roll: R(-2) },
    ]) },
    { f: STAY, cut: true, s: rail([
      { f: STAY, pos: add(ME, [0.35, 1.45, 1.7]), look: add(ME, [0.12, 1.15, 0]), fov: 30, roll: R(4) },
      { f: S1("hook"), pos: add(ME, [0.3, 1.4, 1.5]), look: add(ME, [0.12, 1.12, 0]), fov: 28, roll: R(-2) },
    ]) },
  ],
  // DANCE: Meera dancing before the shrine, the image of Krishna behind her; drift round
  [SH.dance]: [{ f: S0("dance"), s: rail([
    { f: S0("dance"), pos: add(ME, [-1.8, 1.4, 3.4]), look: add(ME, [0, 1.3, -1.2]), fov: 46, roll: R(-3) },
    { f: S1("dance"), pos: add(ME, [1.4, 1.5, 3.2]), look: add(ME, [0, 1.3, -1.2]), fov: 46, roll: R(3) },
  ]) }],
  // RANA: the Rana furious on his seat -> the messenger carrying the golden cup -> back on the Rana's sly smile, "poison"
  [SH.rana]: [
    { f: S0("rana"), s: rail([
      { f: S0("rana"), pos: add(RA, [-1.0, 1.2, 2.4]), look: eye(RA, 1.1), fov: 38, roll: R(4) },
      { f: GOLDEN - 2, pos: add(RA, [-0.9, 1.2, 2.1]), look: eye(RA, 1.15), fov: 36, roll: R(-2) },
    ]) },
    { f: GOLDEN, cut: true, s: rail([
      { f: GOLDEN, pos: add(AT.messenger, [-0.8, 1.3, 2.4]), look: add(AT.messenger, [0, 1.1, 0]), fov: 40, roll: R(-3) },
      { f: LIED - 2, pos: add(AT.messenger, [-0.6, 1.3, 2.1]), look: add(AT.messenger, [0, 1.1, 0]), fov: 38, roll: R(2) },
    ]) },
    { f: LIED, cut: true, s: rail([
      { f: LIED, pos: add(RA, [-0.7, 1.2, 1.9]), look: eye(RA, 1.15), fov: 34, roll: R(-5) },
      { f: S1("rana"), pos: add(RA, [-0.6, 1.2, 1.7]), look: eye(RA, 1.15), fov: 32, roll: R(3) },
    ]) },
  ],
  // MAID: the maid begging, Meera calm; on "offered" she turns the cup up to the shrine (the lens rises behind her)
  [SH.maid]: [{ f: S0("maid"), s: rail([
    { f: S0("maid"), pos: add(ME, [-0.4, 1.4, 3.0]), look: add(ME, [-0.6, 1.2, 0]), fov: 44, roll: R(3) },
    { f: OFFERED + 2, ease: true, pos: add(ME, [0.6, 1.9, 2.6]), look: add(ME, [0, 1.1, -2.6]), fov: 46, roll: R(-2) },
    { f: S1("maid"), pos: add(ME, [0.5, 1.9, 2.4]), look: add(ME, [0, 1.1, -2.6]), fov: 46, roll: R(-1) },
  ]) }],
  // DRINK: "Wait." tight; she drinks every drop
  [SH.drink]: [{ f: S0("drink"), s: rail([
    { f: S0("drink"), pos: add(ME, [0.4, 1.5, 2.4]), look: eye(ME, 1.35), fov: 38, roll: R(4) },
    { f: S1("drink"), pos: add(ME, [0.3, 1.5, 1.9]), look: eye(ME, 1.45), fov: 34, roll: R(-3) },
  ]) }],
  // COURT: wide from behind the Rana: the whole court leaning in, waiting
  [SH.court]: [{ f: S0("court"), s: rail([
    { f: S0("court"), pos: add(RA, [1.4, 2.4, 3.4]), look: add(ME, [0, 1.0, 0]), fov: 48, roll: R(-2) },
    { f: S1("court"), pos: add(RA, [1.0, 2.2, 2.8]), look: add(ME, [0, 1.0, 0]), fov: 46, roll: R(2) },
  ]) }],
  // NECTAR: she keeps singing; the cup glows gold on "nectar" (flash)
  [SH.nectar]: [{ f: S0("nectar"), s: rail([
    { f: S0("nectar"), pos: add(ME, [-0.6, 1.4, 2.8]), look: eye(ME, 1.25), fov: 42, roll: R(-3) },
    { f: NECTAR + 2, ease: true, pos: add(ME, [0.2, 1.3, 2.2]), look: add(ME, [0.1, 1.15, 0]), fov: 38, roll: R(3) },
    { f: S1("nectar"), pos: add(ME, [0.2, 1.3, 2.1]), look: add(ME, [0.1, 1.15, 0]), fov: 37, roll: R(4) },
  ]) }],
  // BASKET: low on the basket: the lid lifts, a cobra rises -> on "garland" it is flowers
  [SH.basket]: [{ f: S0("basket"), s: rail([
    { f: S0("basket"), pos: add(AT.basket, [0.4, 0.8, 2.0]), look: add(AT.basket, [0, 0.5, 0]), fov: 40, roll: R(-4) },
    { f: GARLAND, ease: true, pos: add(AT.basket, [-0.2, 1.4, 3.0]), look: add(AT.basket, [-0.5, 0.9, -0.3]), fov: 44, roll: R(3) },
    { f: S1("basket"), pos: add(AT.basket, [-0.2, 1.4, 2.9]), look: add(AT.basket, [-0.5, 0.95, -0.3]), fov: 44, roll: R(2) },
  ]) }],
  // SEE: night, lamps: Meera kneels before the shrine; the image glows; the blessing comes back to her
  [SH.see]: [{ f: S0("see"), s: rail([
    { f: S0("see"), pos: add(ME, [1.6, 1.4, 3.0]), look: add(ME, [-0.2, 1.0, -1.6]), fov: 46, roll: R(3) },
    { f: S1("see"), pos: add(ME, [1.0, 1.3, 2.4]), look: add(ME, [-0.2, 1.0, -1.6]), fov: 44, roll: R(-2) },
  ]) }],
  // END: Meera smiling with the garland before the shrine, golden; CTA
  [SH.end]: [{ f: S0("end"), s: rail([
    { f: S0("end"), pos: add(ME, [0.2, 1.8, 5.2]), look: add(ME, [0, 1.3, -1.2]), fov: 46, roll: R(2) },
    { f: S1("end"), pos: add(ME, [0.1, 1.7, 4.6]), look: add(ME, [0, 1.3, -1.2]), fov: 46, roll: R(-1) },
  ]) }],
};
const KICKS: number[] = [DRANK, DIE, STAY, FURIOUS, GOLDEN, LIED, POISON3, OFFERED, WAIT, DRANK5, FALL, NECTAR, SNAKE, GARLAND, BLESSING];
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
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(STAY, 0.06), pk(NECTAR, 0.08, 14), pk(GARLAND, 0.06));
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
void O; void POISON1; void SMILED1; void CUP1; void LOVED; void SANG; void DANCED; void VILLAGE; void SENT; void KNEW; void SMILED4; void SINGING; void BASKET; void SEE; void OFFER7; void TAKES; void OFFER8; void COMMENT; void MURTI; void TULSI; void BEGGED;
