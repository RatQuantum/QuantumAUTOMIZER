// Timeline of Day 113 "Arjuna's chariot burns" (English). Shots are anchored to WORDS of the narration
// (stories/day113/words.json). Formula: paradox hook as fact -> setting -> stakes -> "Wait." turn -> the miracle ->
// "You see," the meaning -> payoff + CTA that loops into the hook. Atmosphere (clouds + particles): atmoscfg.ts.
import type { LightName } from "./lights";
import WORDS from "../../../stories/day113/words.json";
import { V3, SetName, at, O, CHARIOT, DECK_Y, WRECKS, BANNERS } from "./layout";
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
export const QUOTED: Record<number, number> = { 4: B(4, "no") };
export const speakAt = (beat: number, f: number) => (QUOTED[beat] !== undefined && f >= QUOTED[beat] - 2 ? talkAt(beat, f) : 0);
export const wordFrames = (beat: number) => words.filter((w) => w.beat === beat).map((w) => Math.round(w.s * FPS));
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
export const END_CARD = B(8, "comment") - 2;
export const CTA_WORD = "SARATHI";
export const KEY_WORDS = ["stepped", "burst", "flames", "stay", "shock", "eighteen", "war", "won", "proud", "servant", "first", "wait", "exploded", "fire", "weapons", "burned", "holding", "thank", "sarathi"];
export const TOTAL = VOICE_END + 12;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const STEPPED1 = L(1, "stepped"), BURST = L(1, "burst"), STAY = L(1, "stay"), SHOCK = L(1, "shock");
export const EIGHTEEN = L(2, "eighteen"), DROVE = L(2, "drove"), WAR2 = L(2, "war");
export const WON = L(3, "won"), PROUD = L(3, "proud"), SERVANT = L(3, "servant");
export const NO = L(4, "no"), FIRST4 = L(4, "first"), CONFUSED = L(4, "confused"), STEPPED4 = L(4, "stepped");
export const WAIT = L(5, "wait"), STEPPED5 = L(5, "stepped"), EXPLODED = L(5, "exploded"), FIRE5 = L(5, "fire");
export const STARED = L(6, "stared"), WEAPONS = L(6, "weapons"), BURNED = L(6, "burned"), HOLDING = L(6, "holding");
export const SEE = L(7, "see"), WON7 = L(7, "won"), HOLDING7 = L(7, "holding");
export const THANK = L(8, "thank"), COMMENT = L(8, "comment");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number }?][] = [
  ["hook", 0, "golden", "field", { sunAz: 30, sunEl: 8 }],
  ["drive", LS(2) - 3, "day", "field", { sunAz: 90, sunEl: 35 }],
  ["won", LS(3) - 3, "golden", "field", { sunAz: 40, sunEl: 10 }],
  ["first", LS(4) - 3, "golden", "field", { sunAz: 40, sunEl: 10 }],
  ["boom", LS(5) - 3, "golden", "field", { sunAz: 30, sunEl: 8 }],
  ["explain", LS(6) - 3, "golden", "field", { sunAz: 20, sunEl: 6 }],
  ["see", LS(7) - 3, "night", "field", { sunAz: -40, sunEl: 30 }],
  ["end", LS(8) - 3, "golden", "field", { sunAz: 20, sunEl: 6 }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
export const FLASH_AT = EXPLODED;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = SH.end;
export const XFADE: Record<number, number> = { [SH.see]: 10 };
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

// ---------------- the chariot (pure functions of shot + frame) ----------------
/** fire on the chariot 0..1: bursts on "burst" (hook) / "exploded", burns on, a charred frame by the end */
export const fireAt = (id: number, f: number) =>
  id === SH.hook ? (f >= BURST ? 1 : 0) : id === SH.boom ? (f >= EXPLODED ? 1 : 0) : id === SH.explain ? 1 : id === SH.see ? 0.7 : id === SH.end ? 0.45 : 0;
/** the blast: 0..1 over 14 frames from the explosion (pieces fly, the flash) */
export const blastAt = (id: number, f: number) => { const f0 = id === SH.hook ? BURST : id === SH.boom ? EXPLODED : -1; return f0 < 0 || f < f0 ? 0 : Math.min(1, (f - f0) / 14); };
/** the chariot drives along x in "drive" (the wheels turn, the horses gallop) */
export const driveAt = (id: number, f: number) => (id === SH.drive ? -6 + 0.09 * (f - S0("drive")) : 0);
/** the Hanuman banner on the flagstaff is there until the chariot burns */
export const flagOn = (id: number, f: number) => fireAt(id, f) === 0 && !(id === SH.boom && f >= STEPPED5);
/** the ghost weapons glowing in the wreck while Krishna explains (from "weapons") */
export const ghostWeapons = (id: number, f: number) => id === SH.explain && f >= WEAPONS;

// ---------------- marks ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const fd = (x: number, y: number, z: number): V3 => at("field", x, y, z);
export const AT = {
  /** on the deck: the driver (front, x + 0.5) and Arjuna (back); on the ground beside it (lens side) */
  krishnaDeck: fd(CHARIOT[0] + 0.55, DECK_Y, CHARIOT[2]), arjunaDeck: fd(CHARIOT[0] - 0.45, DECK_Y, CHARIOT[2]),
  arjunaGround: fd(CHARIOT[0] - 1.6, 0, CHARIOT[2] + 2.2), krishnaGround: fd(CHARIOT[0] + 0.2, 0, CHARIOT[2] + 2.6),
};
/** a warrior stepping down from the deck to the ground over 10 frames from f0 (a small hop) */
export const stepDown = (from: V3, to: V3, f: number, f0: number): V3 => {
  const u = clamp01((f - f0) / 10);
  return [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + 0.4 * Math.sin(Math.PI * u), from[2] + (to[2] - from[2]) * u];
};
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
const CH: V3 = [CHARIOT[0], 0, CHARIOT[2]], AG = AT.arjunaGround, KG = AT.krishnaGround;
const CAMS: Record<number, Key[]> = {
  // HOOK: Krishna's foot touching the ground -> cut "burst": wide, the chariot erupts -> cut "stay": Arjuna's face lit by it
  [SH.hook]: [
    { f: 0, s: rail([
      { f: 0, pos: add(KG, [1.2, 0.8, 2.6]), look: add(KG, [-0.3, 0.9, -1.0]), fov: 44, roll: R(-5) },
      { f: BURST - 2, pos: add(KG, [1.0, 0.9, 2.4]), look: add(KG, [-0.3, 1.0, -1.0]), fov: 42, roll: R(3) },
    ]) },
    { f: BURST, cut: true, s: rail([
      { f: BURST, pos: add(CH, [-1.0, 2.6, 9.0]), look: add(CH, [0, 1.6, 0]), fov: 48, roll: R(4) },
      { f: STAY, pos: add(CH, [-0.8, 2.4, 8.0]), look: add(CH, [0, 1.6, 0]), fov: 46, roll: R(-2) },
    ]) },
    { f: STAY, cut: true, s: rail([
      { f: STAY, pos: add(AG, [0.4, 1.5, 2.0]), look: eye(AG, 1.45), fov: 36, roll: R(-4) },
      { f: S1("hook"), pos: add(AG, [0.3, 1.5, 1.8]), look: eye(AG, 1.45), fov: 34, roll: R(3) },
    ]) },
  ],
  // DRIVE: tracking alongside the charging chariot, low, dust behind; arrows streak past
  [SH.drive]: [{ f: S0("drive"), s: (f) => { const x = driveAt(SH.drive, f); return { pos: [x + 3.4, 1.5, CH[2] + 8.6] as V3, look: [x + 1.9, 1.3, CH[2]] as V3, fov: 46, roll: R(-3 + 2 * Math.sin(f * 0.2)) }; } }],
  // WON: dusk, the field quiet; Arjuna standing proud on the deck, Krishna at the reins
  [SH.won]: [{ f: S0("won"), s: rail([
    { f: S0("won"), pos: add(CH, [-2.6, 1.6, 6.4]), look: add(CH, [0, 1.9, 0]), fov: 46, roll: R(-2) },
    { f: PROUD + 2, ease: true, pos: add(AT.arjunaDeck, [-0.6, 0.6, 2.6]), look: eye(AT.arjunaDeck, 1.5), fov: 38, roll: R(3) },
    { f: S1("won"), pos: add(AT.arjunaDeck, [-0.5, 0.6, 2.3]), look: eye(AT.arjunaDeck, 1.5), fov: 36, roll: R(4) },
  ]) }],
  // FIRST: Krishna: "You get down first." Arjuna steps down, puzzled
  [SH.first]: [{ f: S0("first"), s: rail([
    { f: S0("first"), pos: add(AT.krishnaDeck, [0.6, 0.3, 2.6]), look: eye(AT.krishnaDeck, 1.45), fov: 38, roll: R(3) },
    { f: STEPPED4, ease: true, pos: add(CH, [-0.4, 1.6, 6.0]), look: add(CH, [-0.6, 1.4, 0.6]), fov: 46, roll: R(-2) },
    { f: S1("first"), pos: add(CH, [-0.5, 1.6, 5.6]), look: add(CH, [-0.6, 1.4, 0.6]), fov: 46, roll: R(-1) },
  ]) }],
  // BOOM: wide: Krishna steps down; the chariot explodes (flash, kick); hold on the fire
  [SH.boom]: [{ f: S0("boom"), s: rail([
    { f: S0("boom"), pos: add(CH, [0.8, 1.4, 6.6]), look: add(CH, [0.2, 1.3, 0.4]), fov: 46, roll: R(2) },
    { f: EXPLODED, ease: true, pos: add(CH, [0.4, 1.6, 7.6]), look: add(CH, [0, 1.6, 0]), fov: 50, roll: R(-3) },
    { f: S1("boom"), pos: add(CH, [0.2, 1.8, 8.6]), look: add(CH, [0, 1.8, 0]), fov: 52, roll: R(-5) },
  ]) }],
  // EXPLAIN: Arjuna staring; Krishna explains; the ghost weapons glow in the burning wreck
  [SH.explain]: [{ f: S0("explain"), s: rail([
    { f: S0("explain"), pos: add(AG, [0.6, 1.5, 2.2]), look: eye(AG, 1.4), fov: 38, roll: R(-3) },
    { f: WEAPONS, ease: true, pos: add(CH, [-1.4, 1.8, 5.4]), look: add(CH, [0, 1.2, 0]), fov: 46, roll: R(3) },
    { f: HOLDING, ease: true, pos: add(KG, [0.6, 1.4, 2.4]), look: eye(KG, 1.5), fov: 38, roll: R(-2) },
    { f: S1("explain"), pos: add(KG, [0.5, 1.4, 2.2]), look: eye(KG, 1.5), fov: 37, roll: R(-1) },
  ]) }],
  // SEE: night: the two of them before the embers, Krishna's hand on Arjuna's shoulder; a slow push
  [SH.see]: [{ f: S0("see"), s: rail([
    { f: S0("see"), pos: add(CH, [-0.6, 1.6, 9.0]), look: add(CH, [-0.6, 1.2, 2.4]), fov: 44, roll: R(2) },
    { f: S1("see"), pos: add(CH, [-0.6, 1.5, 7.6]), look: add(CH, [-0.6, 1.2, 2.4]), fov: 42, roll: R(-1) },
  ]) }],
  // END: dusk wide, CTA
  [SH.end]: [{ f: S0("end"), s: rail([
    { f: S0("end"), pos: add(CH, [0.2, 2.2, 10.0]), look: add(CH, [-0.4, 1.3, 1.6]), fov: 46, roll: R(2) },
    { f: S1("end"), pos: add(CH, [0.1, 2.1, 9.0]), look: add(CH, [-0.4, 1.35, 1.6]), fov: 46, roll: R(-1) },
  ]) }],
};
const KICKS: number[] = [STEPPED1, BURST, STAY, WON, PROUD, NO, STEPPED4, WAIT, STEPPED5, EXPLODED, WEAPONS, HOLDING, HOLDING7];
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
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(BURST, 0.09, 14), pk(EXPLODED, 0.1, 16), pk(WAIT, 0.06));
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
