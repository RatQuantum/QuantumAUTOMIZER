// Timeline of Day 115 "Aghasura" (English). Shots are anchored to WORDS of the narration
// (stories/day115/words.json). Formula: paradox hook as fact -> setting -> stakes -> "Wait." turn -> the miracle ->
// "You see," the meaning -> payoff + CTA that loops into the hook. Atmosphere (clouds + particles): atmoscfg.ts.
import type { LightName } from "./lights";
import WORDS from "../../../stories/day115/words.json";
import { V3, SetName, at, O, HEAD, MOUTH_W, MOUTH_H, ROAD, TREES } from "./layout";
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
export const CTA_WORD = "SAKHA";
export const KEY_WORDS = ["walked", "snake", "mouth", "laughing", "stay", "cave", "mountain", "road", "demon", "aghasura", "game", "dark", "close", "wait", "bigger", "hold", "burst", "safe", "knowing", "fear", "sakha"];
export const TOTAL = VOICE_END + 12;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- story events (frames) ----------------
export const WALKED1 = L(1, "walked"), MOUTH1 = L(1, "mouth"), LAUGHING = L(1, "laughing"), STAY = L(1, "stay"), CAVE1 = L(1, "cave");
export const MOUNTAIN = L(2, "mountain"), CAVE2 = L(2, "cave"), ROADW = L(2, "road");
export const DEMON = L(3, "demon"), AGHA = L(3, "aghasura"), GAME = L(3, "game"), WALKED3 = L(3, "walked"), CALVES = L(3, "calves");
export const INSIDE4 = L(4, "inside"), DARK = L(4, "dark"), CLOSE = L(4, "close");
export const WAIT = L(5, "wait"), WALKED5 = L(5, "walked"), BIGGER = L(5, "bigger"), BIGGER2 = L(5, "bigger", 2);
export const HOLD = L(6, "hold"), BURST = L(6, "burst"), OUT = L(6, "out"), SAFE = L(6, "safe");
export const SEE = L(7, "see"), WITHOUT = L(7, "without"), KNOWING2 = L(7, "knowing", 2), WITH7 = L(7, "with");
export const FEAR = L(8, "fear"), COMMENT = L(8, "comment");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName; inside?: boolean };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number }?][] = [
  ["hook", 0, "golden", "forest", { sunAz: 30, sunEl: 10 }],
  ["find", LS(2) - 3, "day", "forest", { sunAz: 80, sunEl: 45 }],
  ["reveal", LS(3) - 3, "golden", "forest", { sunAz: 30, sunEl: 10 }],
  ["inside", LS(4) - 3, "night", "gullet", { sunAz: -40, sunEl: 30 }],
  ["grow", LS(5) - 3, "night", "gullet", { sunAz: -40, sunEl: 30 }],
  ["burst", LS(6) - 3, "golden", "forest", { sunAz: 30, sunEl: 10 }],
  ["see", LS(7) - 3, "golden", "forest", { sunAz: 30, sunEl: 8 }],
  ["end", LS(8) - 3, "golden", "forest", { sunAz: 30, sunEl: 8 }],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, o], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(o ?? {}) }));
export const FLASH_AT = BURST;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = SH.end;
export const XFADE: Record<number, number> = { [SH.inside]: 8, [SH.see]: 8 };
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

// ---------------- the snake (pure functions of shot + frame) ----------------
/** the eyes: shut (it looks like a rock) until "stay" in the hook / "demon" in the reveal */
export const eyesOpen = (id: number, f: number) => (id === SH.hook && f >= STAY) || (id === SH.reveal && f >= DEMON) || id === SH.burst;
/** the jaws: wide open, closing from "close" (inside) */
export const jawAt = (id: number, f: number) => (id === SH.inside ? 1 - 0.85 * smooth((f - CLOSE) / 30) : id === SH.grow ? 0.15 : 1);
/** the head bursts from "burst": 0..1 */
export const burstAt = (id: number, f: number) => (id === SH.burst ? smooth((f - BURST) / 10) : id === SH.see || id === SH.end ? 1 : 0);
/** Krishna's size inside the snake (he grows on each "bigger") */
export const growAt = (id: number, f: number) => (id === SH.grow ? 1 + 0.55 * smooth((f - BIGGER) / 10) + 0.6 * smooth((f - BIGGER2) / 10) : 1);
/** the gullet walls squeeze in as it closes, then bulge as Krishna grows */
export const wallAt = (id: number, f: number) => (id === SH.inside ? 1 - 0.25 * smooth((f - CLOSE) / 30) : id === SH.grow ? 0.75 + 0.6 * smooth((f - BIGGER2) / 14) : 1);

// ---------------- marks ----------------
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const fo = (x: number, y: number, z: number): V3 => at("forest", x, y, z);
const gu = (x: number, y: number, z: number): V3 => at("gullet", x, y, z);
export const AT = {
  /** the boys walking up the tongue into the mouth (from, to) */
  walkFrom: [fo(-1.0, 0, 3.4), fo(0.2, 0, 3.8), fo(1.0, 0, 3.0), fo(-0.4, 0, 4.4)] as V3[],
  walkTo: [fo(-0.9, 0, -5.4), fo(0.3, 0, -5.8), fo(0.9, 0, -5.0), fo(-0.3, 0, -4.6)] as V3[],
  krishnaOut: fo(0.4, 0, 2.6),
  inBoys: [gu(-0.9, 0, -2.2), gu(0.2, 0, -2.8), gu(1.0, 0, -2.0), gu(-0.3, 0, -1.4)] as V3[], inKrishna: gu(0.0, 0, 0.4),
  outBoys: [fo(-1.6, 0, 0.6), fo(-0.5, 0, 1.4), fo(0.8, 0, 1.0), fo(1.8, 0, 0.4)] as V3[], outKrishna: fo(0.2, 0, 2.4),
};
void ROAD; void TREES; void MOUTH_W; void MOUTH_H; void HEAD; void gu;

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

const HD: V3 = [HEAD[0], 0, HEAD[2]], IK = AT.inKrishna;
const CAMS: Record<number, Key[]> = {
  // HOOK: behind the boys walking up the red road into the dark mouth, laughing -> cut "stay": low and wide from the
  // side: a huge eye opens above the "cave"
  [SH.hook]: [
    { f: 0, s: rail([
      { f: 0, pos: fo(1.2, 1.6, 7.6), look: fo(0, 1.4, -6.0), fov: 46, roll: R(-4) },
      { f: STAY - 2, pos: fo(0.8, 1.5, 5.6), look: fo(0, 1.6, -6.0), fov: 44, roll: R(3) },
    ]) },
    { f: STAY, cut: true, s: rail([
      { f: STAY, pos: add(HD, [7.0, 2.4, 9.0]), look: add(HD, [0, 3.0, 0]), fov: 50, roll: R(5) },
      { f: S1("hook"), pos: add(HD, [6.4, 2.2, 8.2]), look: add(HD, [0, 3.2, 0]), fov: 48, roll: R(-2) },
    ]) },
  ],
  // FIND: the boys come upon the "mountain" and its "cave" and the red road; crane up over them
  [SH.find]: [{ f: S0("find"), s: rail([
    { f: S0("find"), pos: fo(-1.6, 1.4, 9.0), look: fo(0, 1.4, 2.0), fov: 46, roll: R(-2) },
    { f: ROADW, ease: true, pos: fo(0.0, 3.2, 9.0), look: fo(0, 1.6, -5.0), fov: 50, roll: R(2) },
    { f: S1("find"), pos: fo(0.0, 3.3, 9.2), look: fo(0, 1.8, -5.0), fov: 50, roll: R(3) },
  ]) }],
  // REVEAL: pull back and up: it's a snake, the eyes open on "demon"; the boys skip in with their calves
  [SH.reveal]: [{ f: S0("reveal"), s: rail([
    { f: S0("reveal"), pos: fo(2.0, 2.0, 6.0), look: add(HD, [0, 3.4, 0]), fov: 46, roll: R(-3) },
    { f: GAME, ease: true, pos: fo(8.0, 6.0, 12.0), look: add(HD, [-1.0, 2.0, 2.0]), fov: 52, roll: R(4) },
    { f: S1("reveal"), pos: fo(8.0, 6.2, 12.4), look: add(HD, [-1.0, 2.0, 2.0]), fov: 52, roll: R(5) },
  ]) }],
  // INSIDE: in the dark red gullet; the boys look back at the light of the closing mouth
  [SH.inside]: [{ f: S0("inside"), s: rail([
    { f: S0("inside"), pos: gu(0.6, 1.4, -5.6), look: gu(0, 1.1, 1.0), fov: 50, roll: R(4) },
    { f: S1("inside"), pos: gu(0.4, 1.3, -5.0), look: gu(0, 1.1, 1.0), fov: 46, roll: R(-3) },
  ]) }],
  // GROW: Krishna steps in from the last light; he grows; the walls strain
  [SH.grow]: [{ f: S0("grow"), s: rail([
    { f: S0("grow"), pos: add(IK, [2.0, 1.3, -1.6]), look: add(IK, [0, 1.1, 0.8]), fov: 46, roll: R(-3) },
    { f: BIGGER2 + 4, ease: true, pos: add(IK, [2.2, 1.2, -4.4]), look: add(IK, [0, 2.0, 0]), fov: 52, roll: R(4) },
    { f: S1("grow"), pos: add(IK, [2.2, 1.2, -4.6]), look: add(IK, [0, 2.2, 0]), fov: 54, roll: R(5) },
  ]) }],
  // BURST: wide on the head: it bursts open in light; out come the boys and calves
  [SH.burst]: [{ f: S0("burst"), s: rail([
    { f: S0("burst"), pos: fo(3.0, 3.0, 11.0), look: add(HD, [0, 3.0, 2.0]), fov: 52, roll: R(-3) },
    { f: OUT + 2, ease: true, pos: fo(1.2, 1.8, 7.4), look: fo(0, 1.2, 0.6), fov: 46, roll: R(3) },
    { f: S1("burst"), pos: fo(1.0, 1.7, 7.0), look: fo(0, 1.2, 0.6), fov: 45, roll: R(4) },
  ]) }],
  // SEE: Krishna and the boys together in the clearing, golden
  [SH.see]: [{ f: S0("see"), s: rail([
    { f: S0("see"), pos: fo(-1.4, 1.5, 6.4), look: fo(0, 1.1, 1.2), fov: 44, roll: R(2) },
    { f: S1("see"), pos: fo(-1.0, 1.5, 5.6), look: fo(0, 1.1, 1.2), fov: 42, roll: R(-1) },
  ]) }],
  // END: wide, the burst snake behind them like a broken hill; CTA
  [SH.end]: [{ f: S0("end"), s: rail([
    { f: S0("end"), pos: fo(0.4, 2.2, 9.0), look: fo(0, 1.4, 0.0), fov: 46, roll: R(2) },
    { f: S1("end"), pos: fo(0.3, 2.1, 8.2), look: fo(0, 1.45, 0.0), fov: 46, roll: R(-1) },
  ]) }],
};
const KICKS: number[] = [MOUTH1, STAY, MOUNTAIN, DEMON, GAME, DARK, CLOSE, WAIT, BIGGER, BIGGER2, BURST, OUT, SAFE, KNOWING2];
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
  return Math.max(f < 14 ? 0.07 * (1 - f / 14) : 0, pk(STAY, 0.07), pk(BIGGER2, 0.07), pk(BURST, 0.1, 16));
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
