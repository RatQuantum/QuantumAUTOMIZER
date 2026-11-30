// Timeline of Day 109 "Brahma hides the calves" (English). Shots are anchored to WORDS of the narration
// (stories/day109/words.json). Script formula: paradox hook as fact -> setting -> act -> stakes (coils, mother) ->
// "Wait." turn -> the dance -> "You see," mercy -> payoff + CTA that loops into the hook ("Because a little boy...").
// KB-27: 4 framings in the hook, kicks on impacts; the dance stamps land on a 9-frame beat.
import type { LightName } from "./lights";
import WORDS from "../../../stories/day109/words.json";
import { V3, SetName, at, O, RING, CALVES, LOTUS, HUTS } from "./layout";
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
export const CTA_WORD = "HARI";
export const KEY_WORDS = ["year", "every", "secretly", "krishna", "stay", "test", "hid", "cave", "asleep", "gone", "waiting", "wait", "became", "same", "nobody", "saw", "fell", "inside", "bow", "hari"];
export const TOTAL = VOICE_END + 12;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const YEAR = L(1, "year"), SECRET = L(1, "secretly"), STAY = L(1, "stay");
export const NOON = L(2, "noon"), LUNCH = L(2, "lunch"), GRAZED = L(2, "grazed");
export const BRAHMA = L(3, "brahma"), HID = L(3, "hid"), BOYS3 = L(3, "boys"), CAVE = L(3, "cave"), ASLEEP = L(3, "asleep");
export const LOOKED = L(4, "looked"), GONE = L(4, "gone"), MOTHERS = L(4, "mothers"), WAITING = L(4, "waiting");
export const WAIT = L(5, "wait"), SMILED = L(5, "smiled"), BECAME = L(5, "became"), SAME = L(5, "same");
export const NOBODY = L(6, "nobody"), LOVED = L(6, "loved"), CAMEBACK = L(6, "came"), SAW = L(6, "saw"), EVERY6 = L(6, "every");
export const SEE = L(7, "see"), FELL = L(7, "fell"), INSIDE = L(7, "inside");
export const BOW = L(8, "bow"), COMMENT = L(8, "comment");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number }?][] = [
  ["hook", 0, "golden", "village", { sunAz: 30, sunEl: 10 }],
  ["lunch", LS(2) - 3, "day", "river", { sunAz: 80, sunEl: 50 }],
  ["brahma", LS(3) - 3, "day", "river", { sunAz: 110, sunEl: 45 }],
  ["cave", CAVE - 3, "night", "cave", { sunAz: -40, sunEl: 35 }],
  ["alone", LS(4) - 3, "day", "river", { sunAz: 80, sunEl: 45 }],
  ["mothers", MOTHERS - 3, "golden", "village", { sunAz: 30, sunEl: 8 }],
  ["became", LS(5) - 3, "day", "river", { sunAz: 60, sunEl: 40 }],
  ["year", LS(6) - 3, "golden", "village", { sunAz: 40, sunEl: 10 }],
  ["seeall", SAW - 3, "golden", "village", { sunAz: 20, sunEl: 10 }],
  ["bow", LS(7) - 3, "golden", "village", { sunAz: 20, sunEl: 10 }],
  ["end", LS(8) - 3, "golden", "village", { sunAz: 30, sunEl: 10 }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
export const FLASH_AT = SAW;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = SH.end;
export const XFADE: Record<number, number> = { [SH.cave]: 8, [SH.year]: 8 };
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

// ---------------- who is where (pure functions of shot + frame) ----------------
/** the boys at the lunch ring: present, and how far popped in (0..1) */
export const boysAt = (id: number, f: number, i: number) =>
  id === SH.lunch ? 1 : id === SH.brahma ? 1 - smooth((f - BOYS3 - i * 2) / 6) : id === SH.became ? smooth((f - BECAME - 4 - i * 4) / 6) : 0;
/** the calves on the bank */
export const calvesAt = (id: number, f: number, i: number) =>
  id === SH.lunch ? 1 : id === SH.brahma ? 1 - smooth((f - HID - i * 2) / 6) : id === SH.became ? smooth((f - BECAME - i * 3) / 6) : 0;
/** do the boys look like Krishna (the reveal): the hook from "secretly", Brahma's eyes from "saw", the bow */
export const reveal = (id: number, f: number) => (id === SH.hook && f >= SECRET) || (id === SH.seeall && f >= SAW) || id === SH.bow;
/** Brahma's lotus over the bank / the village */
export const lotusOn = (id: number, f: number) => id === SH.brahma || id === SH.seeall || (id === SH.year && f >= CAMEBACK);

// ---------------- marks ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const rv = (x: number, y: number, z: number): V3 => at("river", x, y, z);
const cv = (x: number, y: number, z: number): V3 => at("cave", x, y, z);
const vl = (x: number, y: number, z: number): V3 => at("village", x, y, z);
export const AT = {
  krishna: rv(0, 0, 0.6), ring: [rv(-1.3, 0, 0.2), rv(-0.9, 0, -0.9), rv(0.2, 0, -1.4), rv(1.3, 0, -0.8), rv(1.4, 0, 0.4)] as V3[],
  lotus: rv(LOTUS[0], LOTUS[1], LOTUS[2]),
  cave: cv(0, 0, -5.0), sleepers: [cv(-1.3, 0, -4.2), cv(-0.1, 0, -4.6), cv(1.1, 0, -4.3)] as V3[],
  vKrishna: vl(0.2, 0, 1.2), mothers: [vl(-3.6, 0, -1.6), vl(-1.4, 0, -2.6), vl(1.6, 0, -2.4), vl(3.8, 0, -1.4)] as V3[],
  sons: [vl(-3.0, 0, -0.9), vl(-0.8, 0, -1.9), vl(2.2, 0, -1.7), vl(4.4, 0, -0.7)] as V3[],
  vLotus: vl(-2.2, 3.8, -2.4), brahmaBow: vl(-1.0, 0, 1.0),
};
export const CALVES_AT = CALVES; export const HUTS_AT = HUTS;
void RING;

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

const KR = AT.krishna, VK = AT.vKrishna;
const CAMS: Record<number, Key[]> = {
  // HOOK: the village at dusk, boys and mothers -> on "secretly" every boy is Krishna (flash) -> cut "stay": one wink
  [SH.hook]: [
    { f: 0, s: rail([
      { f: 0, pos: vl(0.6, 3.2, 8.4), look: vl(0, 1.0, -1.6), fov: 50, roll: R(-5) },
      { f: SECRET + 2, ease: true, pos: vl(0.4, 2.2, 6.4), look: vl(0, 1.1, -1.6), fov: 48, roll: R(2) },
    ]) },
    { f: STAY, cut: true, s: rail([
      { f: STAY, pos: add(VK, [0.4, 1.3, 2.0]), look: eye(VK, 1.1), fov: 36, roll: R(-4) },
      { f: S1("hook"), pos: add(VK, [0.3, 1.3, 1.8]), look: eye(VK, 1.1), fov: 34, roll: R(3) },
    ]) },
  ],
  // LUNCH: crane down to the ring of boys eating by the river; calves grazing behind
  [SH.lunch]: [{ f: S0("lunch"), s: rail([
    { f: S0("lunch"), pos: rv(1.6, 6.0, 8.0), look: rv(0.6, 0.6, -0.6), fov: 50, roll: R(-3) },
    { f: GRAZED, ease: true, pos: rv(2.4, 2.6, 5.6), look: rv(2.0, 0.8, -0.4), fov: 48, roll: R(2) },
    { f: S1("lunch"), pos: rv(2.6, 2.5, 5.4), look: rv(2.2, 0.8, -0.4), fov: 48, roll: R(3) },
  ]) }],
  // BRAHMA: up to Brahma on his lotus; the calves vanish on "hid", then the boys
  [SH.brahma]: [
    { f: S0("brahma"), s: rail([
      { f: S0("brahma"), pos: add(AT.lotus, [1.6, -1.6, 4.4]), look: add(AT.lotus, [0, 0.9, 0]), fov: 42, roll: R(4) },
      { f: HID - 2, pos: add(AT.lotus, [1.4, -1.4, 4.0]), look: add(AT.lotus, [0, 0.9, 0]), fov: 40, roll: R(-2) },
    ]) },
    { f: HID, cut: true, s: rail([
      { f: HID, pos: rv(1.8, 3.0, 7.0), look: rv(1.6, 0.6, -0.6), fov: 50, roll: R(3) },
      { f: S1("brahma"), pos: rv(1.4, 2.8, 6.4), look: rv(1.0, 0.7, -0.6), fov: 48, roll: R(-2) },
    ]) },
  ],
  // CAVE: night, the boys and calves asleep inside the rock
  [SH.cave]: [{ f: S0("cave"), s: rail([
    { f: S0("cave"), pos: cv(0.6, 1.8, 2.6), look: cv(0, 0.5, -4.6), fov: 46, roll: R(-3) },
    { f: S1("cave"), pos: cv(0.4, 1.5, 1.4), look: cv(0, 0.4, -4.6), fov: 44, roll: R(2) },
  ]) }],
  // ALONE: Krishna alone by the empty ring, looking round; rise to a lonely high angle
  [SH.alone]: [{ f: S0("alone"), s: rail([
    { f: S0("alone"), pos: add(KR, [-1.2, 1.4, 3.0]), look: eye(KR, 1.1), fov: 44, roll: R(-3) },
    { f: S1("alone"), pos: add(KR, [-0.6, 3.4, 5.0]), look: add(KR, [0, 0.6, -0.6]), fov: 48, roll: R(2) },
  ]) }],
  // MOTHERS: the mothers at their doors at dusk, waiting
  [SH.mothers]: [{ f: S0("mothers"), s: rail([
    { f: S0("mothers"), pos: vl(-1.6, 1.6, 4.0), look: vl(-1.6, 1.2, -2.0), fov: 46, roll: R(3) },
    { f: S1("mothers"), pos: vl(-1.2, 1.6, 3.4), look: vl(-1.2, 1.2, -2.0), fov: 44, roll: R(-2) },
  ]) }],
  // BECAME: "Wait." on Krishna's smile; the boys and calves pop out of the light round him; in on one boy for "same faces"
  [SH.became]: [
    { f: S0("became"), s: rail([
      { f: S0("became"), pos: add(KR, [0.3, 1.3, 2.4]), look: eye(KR, 1.1), fov: 38, roll: R(3) },
      { f: BECAME + 2, ease: true, pos: rv(1.2, 3.0, 7.2), look: rv(0.8, 0.8, -0.4), fov: 50, roll: R(-2) },
    ]) },
    { f: SAME, cut: true, s: rail([
      { f: SAME, pos: add(AT.ring[3], [0.4, 1.3, 3.4]), look: add(AT.ring[3], [-0.4, 1.0, 0]), fov: 38, roll: R(-4) },
      { f: S1("became"), pos: add(AT.ring[3], [0.3, 1.3, 3.1]), look: add(AT.ring[3], [-0.4, 1.0, 0]), fov: 36, roll: R(2) },
    ]) },
  ],
  // YEAR: a slow drift past the mothers hugging their sons; Brahma's lotus arrives over the roofs
  [SH.year]: [{ f: S0("year"), s: rail([
    { f: S0("year"), pos: vl(-3.0, 1.6, 3.2), look: vl(-2.6, 1.1, -1.4), fov: 46, roll: R(-2) },
    { f: CAMEBACK + 4, ease: true, pos: vl(0.4, 2.0, 4.6), look: vl(-1.2, 2.2, -1.6), fov: 50, roll: R(3) },
    { f: S1("year"), pos: vl(0.4, 2.0, 4.4), look: vl(-1.2, 2.3, -1.6), fov: 50, roll: R(2) },
  ]) }],
  // SEEALL: Brahma's view: from behind the lotus down onto the village, every boy is Krishna
  [SH.seeall]: [{ f: S0("seeall"), s: rail([
    { f: S0("seeall"), pos: add(AT.vLotus, [-0.8, 1.6, 2.6]), look: vl(0.2, 0.8, -1.2), fov: 50, roll: R(-3) },
    { f: S1("seeall"), pos: add(AT.vLotus, [-0.4, 1.2, 3.4]), look: vl(0.2, 0.8, -1.2), fov: 52, roll: R(2) },
  ]) }],
  // BOW: Brahma at Krishna's feet; every boy around them is Krishna
  [SH.bow]: [{ f: S0("bow"), s: rail([
    { f: S0("bow"), pos: add(VK, [-2.4, 1.2, 3.4]), look: add(VK, [-0.6, 0.9, 0]), fov: 46, roll: R(3) },
    { f: S1("bow"), pos: add(VK, [-1.6, 1.4, 4.4]), look: add(VK, [-0.4, 1.0, -0.6]), fov: 50, roll: R(-2) },
  ]) }],
  // END: Krishna with his friends and the calves in the village, golden; CTA
  [SH.end]: [{ f: S0("end"), s: rail([
    { f: S0("end"), pos: add(VK, [0.2, 1.8, 6.0]), look: add(VK, [0, 1.0, -1.0]), fov: 46, roll: R(2) },
    { f: S1("end"), pos: add(VK, [0.1, 1.7, 5.2]), look: add(VK, [0, 1.05, -1.0]), fov: 46, roll: R(-1) },
  ]) }],
};
const KICKS: number[] = [SECRET, STAY, HID, BOYS3, GONE, WAIT, BECAME, SAME, SAW, FELL, BOW];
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
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(SECRET, 0.07), pk(BECAME, 0.07, 14), pk(SAW, 0.08));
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
void O; void YEAR; void NOON; void LUNCH; void BRAHMA; void ASLEEP; void LOOKED; void WAITING; void SMILED; void NOBODY; void LOVED; void EVERY6; void SEE; void INSIDE; void COMMENT; void HUTS;
