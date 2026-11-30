// Timeline of Day 108 "Draupadi's endless sari" (English). Shots are anchored to WORDS of the narration
// (stories/day108/words.json). Formula: paradox hook as fact -> setting (the dice) -> the outrage -> silence (nobody
// helps) -> "Wait." she lets go and calls -> the miracle (colour after colour) -> "You see," the meaning -> payoff + CTA.
// Kept respectful (brief): the sari is pulled from the shoulder only; a growing heap of coloured cloth carries the miracle.
import type { LightName } from "./lights";
import WORDS from "../../../stories/day108/words.json";
import { V3, SetName, at, O, DICE, DRAUPADI_AT, DUSH_AT, DAIS } from "./layout";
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
/** quoted speech: Duryodhana's "Pull off her sari!" and Draupadi's "Govinda!" */
export const QUOTED: Record<number, number> = { 3: B(3, "pull"), 5: B(5, "govinda") };
export const speakAt = (beat: number, f: number) => (QUOTED[beat] !== undefined && f >= QUOTED[beat] - 2 ? talkAt(beat, f) : 0);
export const wordFrames = (beat: number) => words.filter((w) => w.beat === beat).map((w) => Math.round(w.s * FPS));
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
export const END_CARD = B(8, "comment") - 2;
export const CTA_WORD = "GOVINDA";
export const KEY_WORDS = ["pulled", "never", "how", "stay", "name", "dice", "everything", "dragged", "laughed", "pull", "nothing", "nobody", "wait", "govinda", "new", "colour", "fell", "alone", "there", "govinda"];
export const TOTAL = VOICE_END + 12;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const NEVER = L(1, "never"), HOW = L(1, "how"), STAY = L(1, "stay"), NAME = L(1, "name");
export const LOST = L(2, "lost"), DICEW = L(2, "dice"), EVEN = L(2, "even"), DRAU = L(2, "draupadi");
export const DRAGGED = L(3, "dragged"), DURY = L(3, "duryodhana"), LAUGHED = L(3, "laughed"), PULLW = L(3, "pull");
export const BOWED = L(4, "bowed"), ELDERS = L(4, "elders"), NOBODY = L(4, "nobody");
export const WAIT = L(5, "wait"), LETGO = L(5, "let"), RAISED = L(5, "raised"), GOVINDA = L(5, "govinda");
export const PULL1 = L(6, "pulled", 1), NEWC = L(6, "new"), COLOUR = L(6, "colour"), FELL = L(6, "fell");
export const SEE = L(7, "see"), ALONE = L(7, "alone"), CALLED = L(7, "called"), THERE = L(7, "there");
export const CALL8 = L(8, "call"), COMMENT = L(8, "comment");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number; inside?: boolean }?][] = [
  ["hook", 0, "golden", "hall", { sunAz: 40, sunEl: 14, inside: true }],
  ["dice", LS(2) - 3, "golden", "hall", { sunAz: 60, sunEl: 18, inside: true }],
  ["drag", LS(3) - 3, "golden", "hall", { sunAz: 70, sunEl: 16, inside: true }],
  ["silence", LS(4) - 3, "night", "hall", { sunAz: -40, sunEl: 40, inside: true }],
  ["govinda", LS(5) - 3, "golden", "hall", { sunAz: 30, sunEl: 14, inside: true }],
  ["sari", LS(6) - 3, "golden", "hall", { sunAz: 40, sunEl: 14, inside: true }],
  ["see", LS(7) - 3, "golden", "hall", { sunAz: 20, sunEl: 12, inside: true }],
  ["end", LS(8) - 3, "golden", "hall", { sunAz: 20, sunEl: 12, inside: true }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
export const FLASH_AT = GOVINDA;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = SH.see;
export const XFADE: Record<number, number> = { [SH.silence]: 8, [SH.see]: 8 };
export const blackoutAt = (_f: number) => 0;
export const POOL: Record<number, [number, number, number, number]> = { [SH.silence]: [DRAUPADI_AT[0], 1.2, DRAUPADI_AT[2], 2.6] };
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

// ---------------- the sari (pure functions of shot + frame) ----------------
/** one tug every TUG frames while he pulls (the colour changes on each tug) */
export const TUG = 11;
/** is Dushasana pulling now (the hook, and the miracle line until he falls) */
export const pulling = (id: number, f: number) => id === SH.hook || (id === SH.sari && f >= PULL1 && f < FELL);
/** how many tugs have happened (drives the heap and the cloth colour) */
export const tugsAt = (id: number, f: number) =>
  id === SH.hook ? 30 + Math.floor(f / TUG) : id === SH.sari ? Math.max(0, Math.floor((Math.min(f, FELL) - PULL1) / TUG) + 1) : id === SH.see || id === SH.end ? 40 : 0;
/** the cloth runs from her shoulder to his hands (from "pull" in line 3 on, and in the hook) */
export const clothOn = (id: number, f: number) => id === SH.hook || (id === SH.drag && f >= PULLW + 6) || id === SH.silence || id === SH.govinda || id === SH.sari;
/** the yank: 0..1 within the current tug (fast back, slow forward) */
export const yankAt = (f: number) => { const n = ((f % TUG) + TUG) % TUG; return n < 3 ? n / 3 : 1 - (n - 3) / (TUG - 3); };
/** Krishna's light above the hall (from "Govinda" on) */
export const krishnaOn = (id: number, f: number) => (id === SH.govinda && f >= GOVINDA) || id === SH.sari || id === SH.see || id === SH.end || (id === SH.hook && f >= NAME);
export const SARI_COLS = ["#d8302a", "#f2b630", "#2a8ad0", "#2fa05a", "#c8326a", "#7a4ac8", "#f07a2a", "#1aa0a0"];

// ---------------- marks ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const hl = (x: number, y: number, z: number): V3 => at("hall", x, y, z);
export const AT = {
  draupadi: DRAUPADI_AT, dush: DUSH_AT,
  dhrita: hl(0, DAIS.y, -8.6), duryo: hl(3.6, 0, -1.6), karna: hl(4.4, 0, -0.6), kaurava: [hl(5.0, 0, -2.6), hl(3.2, 0, -3.0)] as V3[],
  bhishma: hl(-2.2, DAIS.y, -7.2), drona: hl(-3.2, DAIS.y, -7.4),
  yudhi: hl(-2.6, 0, -2.8), pandavas: [hl(-3.4, 0, -1.6), hl(-4.2, 0, -2.4), hl(-3.8, 0, -0.7), hl(-4.8, 0, -1.2)] as V3[],
  krishna: hl(0, 3.4, -2.4),
  entry: hl(1.6, 0, 7.5),
};
/** Dushasana drags her in from the doors on "dragged" */
export const DRAG = { a: AT.entry, b: DRAUPADI_AT, f0: DRAGGED - 4, f1: DURY + 6 };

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
const DR = AT.draupadi, DS = AT.dush, MID: V3 = [(DR[0] + DS[0]) / 2, 0, (DR[2] + DS[2]) / 2];

const CAMS: Record<number, Key[]> = {
  // HOOK: on the pull: the cloth streaming off her shoulder into his hands -> cut "never": wide, the mountain of cloth
  // -> cut "how": her raised hands -> push up to the light on "name"
  [SH.hook]: [
    { f: 0, s: rail([
      { f: 0, pos: add(MID, [0.4, 1.6, 4.4]), look: add(MID, [0, 1.15, 0]), fov: 46, roll: R(-6) },
      { f: NEVER - 2, pos: add(MID, [0.2, 1.5, 5.0]), look: add(MID, [0, 1.15, 0]), fov: 46, roll: R(3) },
    ]) },
    { f: NEVER, cut: true, s: rail([
      { f: NEVER, pos: add(MID, [-1.8, 3.2, 7.4]), look: add(MID, [0.3, 0.8, 0]), fov: 46, roll: R(3) },
      { f: HOW, pos: add(MID, [-1.4, 2.9, 6.6]), look: add(MID, [0.3, 0.9, 0]), fov: 44, roll: R(-2) },
    ]) },
    { f: HOW, cut: true, s: rail([
      { f: HOW, pos: add(DR, [-0.5, 1.3, 2.6]), look: eye(DR, 1.5), fov: 40, roll: R(5) },
      { f: NAME, ease: true, pos: add(DR, [-0.4, 1.1, 3.0]), look: add(AT.krishna, [0, -0.2, 0]), fov: 46, roll: R(-3) },
      { f: S1("hook"), pos: add(DR, [-0.4, 1.1, 3.0]), look: add(AT.krishna, [0, -0.1, 0]), fov: 45, roll: R(-2) },
    ]) },
  ],
  // DICE: crane down the hall to the dice board; dice roll on "dice"; the king's son loses -> cut to Yudhishthira's face
  [SH.dice]: [
    { f: S0("dice"), s: rail([
      { f: S0("dice"), pos: hl(0.5, 5.4, 8.0), look: hl(0, 1.2, -5.0), fov: 50, roll: R(-2) },
      { f: DICEW - 2, ease: true, pos: add(DICE, [0.9, 1.2, 2.0]), look: add(DICE, [0, 0.45, 0]), fov: 40, roll: R(3) },
    ]) },
    { f: EVEN, cut: true, s: rail([
      { f: EVEN, pos: add(AT.yudhi, [0.6, 1.5, 2.2]), look: eye(AT.yudhi, 1.35), fov: 38, roll: R(-4) },
      { f: S1("dice"), pos: add(AT.yudhi, [0.5, 1.5, 1.9]), look: eye(AT.yudhi, 1.35), fov: 35, roll: R(2) },
    ]) },
  ],
  // DRAG: from the doors as he drags her in -> Duryodhana laughing on his side
  [SH.drag]: [
    { f: S0("drag"), s: rail([
      { f: S0("drag"), pos: hl(-1.6, 1.6, 4.6), look: hl(1.0, 1.2, 6.0), fov: 46, roll: R(-3) },
      { f: DURY, ease: true, pos: hl(-1.4, 1.7, 4.2), look: hl(0.6, 1.2, 1.0), fov: 44, roll: R(2) },
    ]) },
    { f: LAUGHED, cut: true, s: rail([
      { f: LAUGHED, pos: add(AT.duryo, [-0.7, 1.5, 2.2]), look: eye(AT.duryo, 1.45), fov: 38, roll: R(5) },
      { f: S1("drag"), pos: add(AT.duryo, [-0.55, 1.45, 1.9]), look: eye(AT.duryo, 1.5), fov: 34, roll: R(-3) },
    ]) },
  ],
  // SILENCE: the husbands with bowed heads -> the elders looking away -> a high, lonely wide on her
  [SH.silence]: [
    { f: S0("silence"), s: rail([
      { f: S0("silence"), pos: add(AT.pandavas[0], [1.0, 1.4, 3.0]), look: add(AT.pandavas[0], [-0.4, 1.2, -0.4]), fov: 44, roll: R(-3) },
      { f: ELDERS - 2, pos: add(AT.pandavas[0], [0.8, 1.4, 2.6]), look: add(AT.pandavas[0], [-0.4, 1.2, -0.4]), fov: 42, roll: R(2) },
    ]) },
    { f: ELDERS, cut: true, s: rail([
      { f: ELDERS, pos: add(AT.bhishma, [0.2, 1.6, 3.0]), look: add(AT.bhishma, [-0.4, 1.4, 0]), fov: 40, roll: R(3) },
      { f: NOBODY - 2, pos: add(AT.bhishma, [0.1, 1.6, 2.7]), look: add(AT.bhishma, [-0.4, 1.4, 0]), fov: 38, roll: R(-2) },
    ]) },
    { f: NOBODY, cut: true, s: rail([
      { f: NOBODY, pos: add(DR, [0.0, 6.0, 5.0]), look: add(DR, [0, 0.6, 0]), fov: 46, roll: R(0) },
      { f: S1("silence"), pos: add(DR, [0.0, 6.6, 5.6]), look: add(DR, [0, 0.6, 0]), fov: 46, roll: R(2) },
    ]) },
  ],
  // GOVINDA: low on her as she lets go and raises her hands; on "Govinda" tilt up to the light over the hall
  [SH.govinda]: [{ f: S0("govinda"), s: rail([
    { f: S0("govinda"), pos: add(DR, [0.4, 1.1, 2.8]), look: eye(DR, 1.4), fov: 40, roll: R(-4) },
    { f: RAISED + 2, ease: true, pos: add(DR, [0.2, 0.8, 2.6]), look: eye(DR, 1.6), fov: 42, roll: R(3) },
    { f: GOVINDA + 6, ease: true, pos: add(DR, [0.0, 0.7, 3.8]), look: add(AT.krishna, [0, -0.6, 0]), fov: 50, roll: R(-2) },
    { f: S1("govinda"), pos: add(DR, [0.0, 0.8, 4.0]), look: add(AT.krishna, [0, -0.7, 0]), fov: 50, roll: R(-1) },
  ]) }],
  // SARI: side-on two-shot of the pulling; the heap grows; widen as colour follows colour; he falls on "fell"
  [SH.sari]: [{ f: S0("sari"), s: rail([
    { f: S0("sari"), pos: add(MID, [0.2, 1.5, 4.6]), look: add(MID, [0, 1.1, 0]), fov: 46, roll: R(3) },
    { f: COLOUR, ease: true, pos: add(MID, [-0.4, 2.4, 6.0]), look: add(MID, [0.2, 1.2, 0]), fov: 48, roll: R(-3) },
    { f: FELL + 4, ease: true, pos: add(MID, [0.6, 1.8, 5.4]), look: add(MID, [0.5, 0.9, 0]), fov: 48, roll: R(4) },
    { f: S1("sari"), pos: add(MID, [0.6, 1.8, 5.2]), look: add(MID, [0.5, 0.9, 0]), fov: 48, roll: R(5) },
  ]) }],
  // SEE: a slow push on her, calm, hands folded, the light above
  [SH.see]: [{ f: S0("see"), s: rail([
    { f: S0("see"), pos: add(DR, [-0.3, 1.2, 5.6]), look: add(DR, [0, 2.6, -1.2]), fov: 54, roll: R(2) },
    { f: S1("see"), pos: add(DR, [-0.2, 1.2, 4.8]), look: add(DR, [0, 2.6, -1.2]), fov: 52, roll: R(-1) },
  ]) }],
  // END: wide on her, the mountain of cloth, the light; CTA
  [SH.end]: [{ f: S0("end"), s: rail([
    { f: S0("end"), pos: add(MID, [-0.4, 1.8, 8.0]), look: add(MID, [0, 2.2, -1.0]), fov: 50, roll: R(2) },
    { f: S1("end"), pos: add(MID, [-0.3, 1.8, 7.2]), look: add(MID, [0, 2.2, -1.0]), fov: 50, roll: R(-1) },
  ]) }],
};
const KICKS: number[] = [NEVER, HOW, DICEW, DRAGGED, LAUGHED, PULLW, NOBODY, WAIT, GOVINDA, NEWC, FELL, THERE];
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
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(GOVINDA, 0.08, 14), pk(FELL, 0.05));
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
void O; void STAY; void LOST; void DRAU; void BOWED; void LETGO; void SEE; void ALONE; void CALLED; void CALL8; void COMMENT;
