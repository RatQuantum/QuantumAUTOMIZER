// Day 106 cast (our own, code-drawn) and the story effects: speech pops, the curse fire, Krishna's arrival burst, the
// grain glint, the "full belly" pops over the sages, and the "?" pop. Krishna is clearly masculine (memory rule):
// blue skin, a gold crown with a peacock feather, a yellow dhoti, a moustache-free young man's face, broad build.
import { Pen, Outfit, INK } from "./toon";

export const KRISHNA: Outfit = { jacket: "#f2b830", pants: "#f2b830", boots: "#3a6ad8", jarik: "#f2c030", jarikPlain: true, jarikShort: true, sash: "#c8262a", hat: "crown", plume: "#2aa05a",
  skin: "#4a7ae0", pearls: true, build: "kid" };
/** Brahma: red-gold skin, a tall crown, a long white beard, red silk (his other faces are fxHead cards beside this one) */
export const BRAHMA: Outfit = { jacket: "#c8262a", pants: "#c8262a", boots: "#7a3a20", jarik: "#e8452c", jarikPlain: true, sash: "#f2b630", hat: "crown", hair: "#f4f4f0", beard: "#f4f4f0", moustache: "#f4f4f0",
  skin: "#e8905a", pearls: true, build: "stout" };
export const BOY = (v: number): Outfit => ({ jacket: ["#e8452c", "#3a7ad8", "#e8b030", "#7a4ac8", "#2f9a5a"][v % 5], pants: "#f6f3ea", boots: "#5a3a2a", jarik: "#f6f3ea", jarikPlain: true, jarikShort: true,
  hat: "hair", hair: "#1a1418", skin: ["#d8a070", "#c8905a", "#e0a878", "#c89060", "#d8a878"][v % 5], build: "kid" });
export const MOTHER = (v: number): Outfit => ({ jacket: ["#c8326a", "#2a8a5a", "#e8742a", "#3a6ab0"][v % 4], pants: "#c8326a", boots: "#7a3a20", dress: ["#d83a7a", "#2f9a5a", "#f08a3a", "#4a7ac8"][v % 4],
  sash: "#f2b630", hat: "hair", hair: "#1a1418", hairdo: "bun", skin: ["#e8b08a", "#d8a070", "#e0a878", "#c8905a"][v % 4], pearls: v % 2 === 0 });
const rr = (p: Pen, x: number, y: number, w: number, h: number, r: number, fill: string, ol = 6) => {
  const g = p.g; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  g.fillStyle = fill; g.fill(); if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.stroke(); }
};
const FONT = "'Arial Black', 'Segoe UI Black', Arial, sans-serif";
const text = (p: Pen, s: string, x: number, y: number, size: number, col: string) => {
  const g = p.g; g.font = `900 ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
/** a speech pop: rounded bubble with a tail, 600 x 260 canvas */
export const fxSay = (p: Pen, s: string, col = "#ffffff", ink = "#1c1a22") => {
  rr(p, 16, 16, 568, 180, 60, col, 8);
  p.poly([[110, 190], [80, 250], [170, 192]], col, 8);
  p.g.fillStyle = col; p.g.fillRect(100, 180, 80, 14);
  text(p, s, 300, 106, s.length > 11 ? 54 : 72, ink);
};
/** an angry jagged shout pop (Durvasa), 600 x 300 */
export const fxShout = (p: Pen, s: string) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, r = i % 2 ? 1 : 0.8; pts.push([300 + Math.cos(a) * 280 * r, 140 + Math.sin(a) * 125 * r]); }
  p.poly(pts, "#ffe14a", 8);
  text(p, s, 300, 140, s.length > 10 ? 56 : 74, "#c8121a");
};
/** a burst of gold rays (Krishna's arrival, the grain), k 0..1 over its life, 400 x 400 */
export const fxRays = (p: Pen, k: number, col = "#ffe27a") => {
  const g = p.g;
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + k * 0.6, r0 = 50 + 60 * k, r1 = r0 + 130 * (1 - k * 0.6);
    g.globalAlpha = Math.max(0, 1 - k); p.stroke([[200 + Math.cos(a) * r0, 200 + Math.sin(a) * r0], [200 + Math.cos(a) * r1, 200 + Math.sin(a) * r1]], i % 2 ? 10 : 18, col); }
  g.globalAlpha = 1;
};
/** a curse flame (red-orange tongues), phase t, 300 x 400 */
export const fxCurse = (p: Pen, t: number) => {
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const col = ["#c8121a", "#f05a1a", "#ffd23a"][k], s = 1 - k * 0.27;
    g.beginPath(); g.moveTo(150 - 110 * s, 390);
    for (let i = 0; i <= 8; i++) { const x = 150 - 110 * s + (i / 8) * 220 * s, y = 390 - (i % 2 ? 300 : 170) * s - 25 * Math.sin(t * 9 + i * 1.7 + k); g.lineTo(x, y); }
    g.lineTo(150 + 110 * s, 390); g.closePath(); g.fillStyle = col; g.fill();
  }
};
/** a "full!" belly pop: a round tummy with a happy curve, 200 x 200 */
export const fxFull = (p: Pen) => {
  p.g.beginPath(); p.g.arc(100, 100, 80, 0, 7); p.g.fillStyle = "#fff3c4"; p.g.fill(); p.g.lineWidth = 7; p.g.strokeStyle = INK; p.g.stroke();
  p.arc(100, 92, 40, 26, 20, 160, 9);
  text(p, "FULL", 100, 150, 30, "#c8121a");
};
/** a big "?" pop over a head, 200 x 260 */
export const fxAsk = (p: Pen) => { text(p, "?", 100, 130, 220, "#ffe27a"); p.g.lineWidth = 8; p.g.strokeStyle = INK; p.g.strokeText("?", 100, 130); };
/** speed lines (sages running), 400 x 200 */
export const fxSpeed = (p: Pen) => { for (let i = 0; i < 7; i++) { const y = 20 + i * 26, x0 = 20 + (i % 3) * 40; p.stroke([[x0, y], [x0 + 260 - (i % 2) * 70, y]], 7, "#ffffff"); } };
/** a big water splash (white crown of drops), k 0..1 over its life, 400 x 400 */
export const fxSplash = (p: Pen, k: number) => {
  const g = p.g; g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 11; i++) { const a = Math.PI * (0.08 + 0.84 * (i / 10)), r = 60 + 150 * k, x = 200 - Math.cos(a) * r, y = 360 - Math.sin(a) * r * (1.3 - 0.4 * k);
    g.beginPath(); g.ellipse(x, y, 16 - 8 * k, 26 - 10 * k, -a + Math.PI / 2, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 4; g.strokeStyle = "#2a6a9a"; g.stroke(); }
  g.beginPath(); g.ellipse(200, 370, 120 + 60 * k, 26, 0, 0, 7); g.fillStyle = "rgba(255,255,255,0.85)"; g.fill();
  g.globalAlpha = 1;
};
/** poison bubbles rising (violet-green), phase t, 300 x 300 */
export const fxBubbles = (p: Pen, t: number) => {
  for (let i = 0; i < 7; i++) { const u = (t * 0.7 + i / 7) % 1, x = 40 + ((i * 97) % 220), y = 280 - u * 240, r = 8 + (i % 3) * 6;
    p.g.globalAlpha = 1 - u; p.ell(x, y, r, r, i % 2 ? "#8a4ac8" : "#5ab04a", 4); }
  p.g.globalAlpha = 1;
};
/** one of Brahma's other faces: a round red-gold head with a white beard and a small crown, eyes shut in meditation
 *  (side = -1 looks left, +1 right), 240 x 260 */
export const fxHead = (p: Pen, side: number, wide = false) => {
  const cx = 120, cy = 150;
  p.poly([[cx - 52, cy + 20], [cx - 30, cy + 100], [cx + 30, cy + 100], [cx + 52, cy + 20]], "#f4f4f0", 7); // the beard
  p.ell(cx, cy, 62, 66, "#e8905a", 7);
  p.poly([[cx - 48, cy - 44], [cx - 40, cy - 100], [cx - 18, cy - 70], [cx, cy - 112], [cx + 18, cy - 70], [cx + 40, cy - 100], [cx + 48, cy - 44]], "#f2b830", 6);
  const ex = side * 10;
  if (wide) { p.ell(cx - 22 + ex, cy - 4, 9, 11, "#ffffff", 4); p.ell(cx + 22 + ex, cy - 4, 9, 11, "#ffffff", 4); p.ell(cx - 22 + ex, cy - 2, 4, 5, INK, 0); p.ell(cx + 22 + ex, cy - 2, 4, 5, INK, 0); }
  else { p.arc(cx - 22 + ex, cy - 6, 10, 6, 20, 160, 5); p.arc(cx + 22 + ex, cy - 6, 10, 6, 20, 160, 5); }
  p.stroke([[cx - 26 + ex, cy + 26], [cx + 26 + ex, cy + 26]], 6, "#f4f4f0"); // the moustache
  p.ell(cx + ex, cy - 40, 6, 9, "#c8121a", 0); // a red tilak
};
/** a pink heart pop (a mother's love), 200 x 200 */
export const fxHeart = (p: Pen) => {
  const g = p.g; g.beginPath(); g.moveTo(100, 170); g.bezierCurveTo(10, 110, 20, 30, 100, 64); g.bezierCurveTo(180, 30, 190, 110, 100, 170); g.closePath();
  g.fillStyle = "#ff5a8a"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(68, 74, 14, 9, -0.6, 0, 7); g.fill();
};
/** sleep Zs, phase t, 200 x 200 */
export const fxZ = (p: Pen, t: number) => {
  const g = p.g; g.font = "900 60px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; g.globalAlpha = 1 - u; g.fillStyle = "#ffffff"; g.lineWidth = 6; g.strokeStyle = INK;
    g.font = `900 ${30 + 30 * u}px Arial Black, Arial, sans-serif`; g.strokeText("Z", 70 + 60 * u, 170 - 140 * u); g.fillText("Z", 70 + 60 * u, 170 - 140 * u); }
  g.globalAlpha = 1;
};
/** a smear of mud round a mouth, 200 x 200 */
export const fxMud = (p: Pen) => { p.ell(100, 110, 70, 40, "#6a4228", 0); p.ell(60, 80, 18, 14, "#7a5232", 0); p.ell(150, 140, 14, 10, "#5a3820", 0); };
/** a tiny swirling galaxy (the universe glimpsed in His mouth), phase t, 256 x 256 */
export const fxCosmos = (p: Pen, t: number) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 4, 128, 128, 120); gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(0.3, "rgba(140,120,255,0.8)"); gr.addColorStop(1, "rgba(20,10,60,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  for (let i = 0; i < 40; i++) { const a = i * 0.9 + t * 6.283, r = 10 + i * 2.6; g.fillStyle = i % 3 ? "#ffffff" : "#ffe08a"; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.6, 2 + (i % 3), 0, 7); g.fill(); }
};
