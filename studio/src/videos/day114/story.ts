// Timeline of Day 114 "Krishna and Bhishma's vow" (English). Shots are anchored to WORDS of the narration
// (stories/day114/words.json). Formula: paradox hook as fact -> setting -> stakes -> "Wait." turn -> the miracle ->
// "You see," the meaning -> payoff + CTA that loops into the hook. Atmosphere (clouds + particles): atmoscfg.ts.
import type { LightName } from "./lights";
import WORDS from "../../../stories/day114/words.json";
import { V3, SetName, at, O, CHARIOT, DECK_Y, WRECKS, BANNERS, BHISHMA_CH, WHEEL_AT } from "./layout";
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
export const QUOTED: Record<number, number> = { 2: B(2, "i"), 3: B(3, "i"), 6: B(6, "come") };
export const speakAt = (beat: number, f: number) => (QUOTED[beat] !== undefined && f >= QUOTED[beat] - 2 ? talkAt(beat, f) : 0);
export const wordFrames = (beat: number) => words.filter((w) => w.beat === beat).map((w) => Math.round(w.s * FPS));
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
export const END_CARD = B(8, "comment") - 2;
export const CTA_WORD = "BHISHMA";
export const KEY_WORDS = ["broke", "promise", "friend", "stay", "happy", "weapon", "swore", "break", "arrows", "losing", "die", "wait", "jumped", "wheel", "ran", "dropped", "folded", "smiled", "come", "devotee", "bhishma"];
export const TOTAL = VOICE_END + 12;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const BROKE = L(1, "broke"), FRIEND = L(1, "friend"), STAY = L(1, "stay"), HAPPY = L(1, "happy");
export const PROMISED = L(2, "promised"), WEAPON = L(2, "weapon");
export const BHISHMA3 = L(3, "bhishma"), SWORE = L(3, "swore"), BREAK3 = L(3, "break"), ARROWS = L(3, "arrows");
export const COULD = L(4, "could"), LOSING = L(4, "losing"), DIE = L(4, "die");
export const WAIT = L(5, "wait"), JUMPED = L(5, "jumped"), WHEELW = L(5, "wheel"), RAN = L(5, "ran");
export const RUN6 = L(6, "run"), DROPPED = L(6, "dropped"), FOLDED = L(6, "folded"), SMILED = L(6, "smiled"), COME = L(6, "come");
export const SEE = L(7, "see"), OWN = L(7, "own"), DEVOTEE = L(7, "devotee");
export const BREAK8 = L(8, "break"), COMMENT = L(8, "comment");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number }?][] = [
  ["hook", 0, "golden", "field", { sunAz: 40, sunEl: 10 }],
  ["promise", LS(2) - 3, "day", "field", { sunAz: 90, sunEl: 40 }],
  ["vow", LS(3) - 3, "golden", "field", { sunAz: 140, sunEl: 12 }],
  ["losing", LS(4) - 3, "golden", "field", { sunAz: 30, sunEl: 6 }],
  ["charge", LS(5) - 3, "golden", "field", { sunAz: 60, sunEl: 10 }],
  ["welcome", LS(6) - 3, "golden", "field", { sunAz: 160, sunEl: 10 }],
  ["see", LS(7) - 3, "golden", "field", { sunAz: 40, sunEl: 8 }],
  ["end", LS(8) - 3, "golden", "field", { sunAz: 40, sunEl: 8 }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
export const FLASH_AT = WHEELW;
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

// ---------------- the chariots (kept from Day 113's set: no fire today) ----------------
export const fireAt = (_id: number, _f: number) => 0;
export const blastAt = (_id: number, _f: number) => 0;
export const driveAt = (_id: number, _f: number) => 0;
export const flagOn = (_id: number, _f: number) => true;
export const ghostWeapons = (_id: number, _f: number) => false;

// ---------------- marks and motion ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const fd = (x: number, y: number, z: number): V3 => at("field", x, y, z);
export const AT = {
  krishnaDeck: fd(CHARIOT[0] + 0.55, DECK_Y, CHARIOT[2]), arjunaDeck: fd(CHARIOT[0] - 0.45, DECK_Y, CHARIOT[2]),
  krishnaGround: fd(CHARIOT[0] + 1.6, 0, CHARIOT[2] + 1.4), bhishmaDeck: fd(BHISHMA_CH[0] - 0.3, DECK_Y, BHISHMA_CH[2]),
  krishnaStop: fd(BHISHMA_CH[0] - 2.8, 0, BHISHMA_CH[2] + 1.6), arjunaGround: fd(CHARIOT[0] - 1.6, 0, CHARIOT[2] + 2.2),
};
export const stepDown = (from: V3, to: V3, f: number, f0: number): V3 => {
  const u = clamp01((f - f0) / 10);
  return [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + 0.4 * Math.sin(Math.PI * u), from[2] + (to[2] - from[2]) * u];
};
/** where Krishna is (the charge): on the deck, jumps down on "jumped", picks up the wheel on "wheel", runs from "ran" */
export const krishnaAt = (id: number, f: number): V3 => {
  if (id === SH.hook) { const u = clamp01(f / 70); return [AT.krishnaGround[0] + (AT.krishnaStop[0] - AT.krishnaGround[0]) * (0.35 + 0.5 * u), 0, AT.krishnaGround[2] + (AT.krishnaStop[2] - AT.krishnaGround[2]) * (0.35 + 0.5 * u)]; }
  if (id === SH.charge) {
    if (f < JUMPED) return AT.krishnaDeck;
    if (f < WHEELW) return stepDown(AT.krishnaDeck, [WHEEL_AT[0] - 0.4, 0, WHEEL_AT[2] + 0.2], f, JUMPED);
    const u = clamp01((f - RAN) / 40), s = u * u * (3 - 2 * u); const a: V3 = [WHEEL_AT[0] - 0.4, 0, WHEEL_AT[2] + 0.2];
    return [a[0] + (AT.krishnaStop[0] - a[0]) * s, 0, a[2] + (AT.krishnaStop[2] - a[2]) * s];
  }
  if (id === SH.welcome || id === SH.see || id === SH.end) return AT.krishnaStop;
  return AT.krishnaDeck;
};
/** the wheel is raised over His head from "wheel" on (the hook too) */
export const wheelUp = (id: number, f: number) => id === SH.hook || (id === SH.charge && f >= WHEELW) || id === SH.welcome || (id === SH.see && f < OWN);
/** arrows raining toward Arjuna (Bhishma's vow and the losing beat) */
export const arrowsOn = (id: number, f: number) => (id === SH.vow && f >= ARROWS) || id === SH.losing;
void WRECKS; void BANNERS;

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
const CH: V3 = [CHARIOT[0], 0, CHARIOT[2]], BH = AT.bhishmaDeck, KS = AT.krishnaStop;
const CAMS: Record<number, Key[]> = {
  // HOOK: Krishna charging with the wheel over his head (low, tracking) -> cut "stay": Bhishma, hands folded, smiling
  [SH.hook]: [
    { f: 0, s: (f) => { const k = krishnaAt(SH.hook, f); return { pos: add(k, [-1.6, 0.7, 3.2]), look: add(k, [0.6, 1.4, 0]), fov: 46, roll: R(-6 + 3 * Math.sin(f * 0.25)) }; } },
    { f: STAY, cut: true, s: rail([
      { f: STAY, pos: add(BH, [-1.2, 0.8, 2.6]), look: eye(BH, 1.4), fov: 38, roll: R(4) },
      { f: S1("hook"), pos: add(BH, [-1.0, 0.8, 2.3]), look: eye(BH, 1.4), fov: 36, roll: R(-2) },
    ]) },
  ],
  // PROMISE: before the war, Krishna at the reins, an open palm: no weapons
  [SH.promise]: [{ f: S0("promise"), s: rail([
    { f: S0("promise"), pos: add(AT.krishnaDeck, [0.8, 0.5, 3.0]), look: eye(AT.krishnaDeck, 1.4), fov: 40, roll: R(3) },
    { f: S1("promise"), pos: add(AT.krishnaDeck, [0.6, 0.5, 2.5]), look: eye(AT.krishnaDeck, 1.45), fov: 37, roll: R(-2) },
  ]) }],
  // VOW: old Bhishma on his chariot, bow raised; on "arrows" the rain of arrows flies toward Arjuna
  [SH.vow]: [{ f: S0("vow"), s: rail([
    { f: S0("vow"), pos: add(BH, [-1.0, 0.6, 2.8]), look: eye(BH, 1.45), fov: 38, roll: R(-3) },
    { f: ARROWS, ease: true, pos: add(CH, [4.4, 2.6, 8.4]), look: add(CH, [4.0, 1.4, -0.4]), fov: 50, roll: R(3) },
    { f: S1("vow"), pos: add(CH, [4.2, 2.6, 8.0]), look: add(CH, [3.6, 1.4, -0.4]), fov: 50, roll: R(4) },
  ]) }],
  // LOSING: Arjuna on his deck, arrows thudding round him, sinking
  [SH.losing]: [{ f: S0("losing"), s: rail([
    { f: S0("losing"), pos: add(AT.arjunaDeck, [-0.6, 0.6, 2.8]), look: eye(AT.arjunaDeck, 1.3), fov: 40, roll: R(5) },
    { f: S1("losing"), pos: add(AT.arjunaDeck, [-0.4, 0.4, 2.3]), look: eye(AT.arjunaDeck, 1.2), fov: 37, roll: R(-6) },
  ]) }],
  // CHARGE: "Wait." on Krishna; he jumps down, lifts the wheel (flash), runs; the lens tracks beside him
  [SH.charge]: [{ f: S0("charge"), s: (f) => { const k = krishnaAt(SH.charge, f), w = f >= RAN;
    return { pos: add(k, [w ? -1.2 : 0.6, w ? 0.9 : 0.8, w ? 3.6 : 3.0]), look: add(k, [w ? 1.2 : 0, 1.35, 0]), fov: w ? 46 : 40, roll: R(w ? -5 + 3 * Math.sin(f * 0.3) : 2) }; } }],
  // WELCOME: over Krishna's shoulder to Bhishma on his deck: he drops his bow, folds his hands, smiles
  [SH.welcome]: [{ f: S0("welcome"), s: rail([
    { f: S0("welcome"), pos: add(KS, [-1.4, 1.6, 2.4]), look: eye(BH, 1.35), fov: 40, roll: R(-2) },
    { f: SMILED, ease: true, pos: add(BH, [-1.4, 0.6, 2.4]), look: eye(BH, 1.45), fov: 36, roll: R(3) },
    { f: S1("welcome"), pos: add(BH, [-1.2, 0.6, 2.1]), look: eye(BH, 1.45), fov: 34, roll: R(4) },
  ]) }],
  // SEE: wide two-shot between the chariots; Krishna lowers the wheel on "own"
  [SH.see]: [{ f: S0("see"), s: rail([
    { f: S0("see"), pos: add(KS, [0.6, 2.0, 7.0]), look: add(KS, [1.4, 1.4, -1.0]), fov: 48, roll: R(2) },
    { f: S1("see"), pos: add(KS, [0.6, 1.9, 6.2]), look: add(KS, [1.4, 1.45, -1.0]), fov: 48, roll: R(-1) },
  ]) }],
  // END: dusk wide, CTA
  [SH.end]: [{ f: S0("end"), s: rail([
    { f: S0("end"), pos: add(KS, [0.4, 2.2, 8.0]), look: add(KS, [1.2, 1.4, -1.0]), fov: 48, roll: R(2) },
    { f: S1("end"), pos: add(KS, [0.3, 2.1, 7.2]), look: add(KS, [1.2, 1.45, -1.0]), fov: 48, roll: R(-1) },
  ]) }],
};
const KICKS: number[] = [BROKE, STAY, WEAPON, SWORE, ARROWS, LOSING, WAIT, JUMPED, WHEELW, RAN, DROPPED, FOLDED, COME, DEVOTEE];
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
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(WHEELW, 0.08), pk(RAN, 0.06, 16), pk(COME, 0.06));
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
