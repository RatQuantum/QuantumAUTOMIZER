// Day 106 cast (our own, code-drawn) and the story effects: speech pops, the curse fire, Krishna's arrival burst, the
// grain glint, the "full belly" pops over the sages, and the "?" pop. Krishna is clearly masculine (memory rule):
// blue skin, a gold crown with a peacock feather, a yellow dhoti, a moustache-free young man's face, broad build.
import { Pen, Outfit, INK } from "./toon";

export const KRISHNA: Outfit = { jacket: "#f2b830", pants: "#f2b830", boots: "#3a6ad8", jarik: "#f2c030", jarikPlain: true, sash: "#c8262a", hat: "crown", plume: "#2aa05a",
  skin: "#4a7ae0", pearls: true, build: "tall" };
export const DRAUPADI: Outfit = { jacket: "#c8262a", pants: "#c8262a", boots: "#7a3a20", dress: "#d8302a", sash: "#f2b630", hat: "hair", hair: "#1a1418", hairdo: "bun", skin: "#e8b08a", pearls: true };
export const DUSHASANA: Outfit = { jacket: "#3a2a5a", pants: "#2a1a3a", boots: "#2a1a1a", jarik: "#4a2a6a", jarikPlain: true, sash: "#c8a030", hat: "diadem", hair: "#1a1418", moustache: "#1a1418", skin: "#c8905a", build: "stout" };
export const DURYODHANA: Outfit = { jacket: "#6a2a8a", pants: "#4a1a5a", boots: "#2a1a1a", jarik: "#7a3a9a", jarikPlain: true, sash: "#f2b630", hat: "crown", hair: "#1a1418", moustache: "#1a1418", skin: "#d8a070", pearls: true, build: "tall" };
export const KARNA: Outfit = { jacket: "#e8b030", pants: "#a8602a", boots: "#5a3a2a", jarik: "#c8802a", jarikPlain: true, sash: "#c8262a", hat: "diadem", hair: "#1a1418", skin: "#c8905a", build: "tall" };
export const KAURAVA = (v: number): Outfit => ({ jacket: ["#5a2a7a", "#7a2a3a"][v % 2], pants: "#2a1a3a", boots: "#2a1a1a", jarik: ["#6a3a8a", "#8a3a4a"][v % 2], jarikPlain: true, hat: "diadem", hair: "#1a1418", moustache: "#1a1418", skin: "#c8905a" });
export const DHRITA: Outfit = { jacket: "#f6efe0", pants: "#e8dcc8", boots: "#5a3a2a", jarik: "#f6efe0", jarikPlain: true, sash: "#f2b630", hat: "crown", hair: "#e8e8e4", beard: "#e8e8e4", moustache: "#e8e8e4", skin: "#d8a878", glasses: false, build: "stout" };
export const BHISHMA: Outfit = { jacket: "#f6f6f2", pants: "#f6f6f2", boots: "#5a3a2a", jarik: "#f6f6f2", jarikPlain: true, sash: "#c8a030", hat: "hair", hair: "#f4f4f0", beard: "#f4f4f0", moustache: "#f4f4f0", skin: "#d8a070", build: "tall" };
export const DRONA: Outfit = { jacket: "#e8742a", pants: "#e8742a", boots: "#5a3a2a", jarik: "#f08a3a", jarikPlain: true, hat: "hair", hair: "#c8c8c4", beard: "#c8c8c4", moustache: "#c8c8c4", skin: "#c8905a" };
export const PANDAVA = (v: number): Outfit => {
  const top = ["#f6f3ea", "#3a6ab0", "#e8b030", "#2f8a4a", "#7a4ac8"][v % 5];
  return { jacket: top, pants: "#f6f3ea", boots: "#5a3a2a", jarik: "#f6f3ea", jarikPlain: true, hat: "hair", hair: "#1a1418", moustache: v === 1 ? "#1a1418" : undefined,
    skin: ["#d8a070", "#c8905a", "#e0a878", "#c89060", "#d8a878"][v % 5], build: v === 1 ? "stout" : "tall" };
};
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
/** a tongue of fire (red, orange, yellow layers that lick upward), phase t, 300 x 400 */
export const fxFlame = (p: Pen, t: number) => {
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const col = ["#e8301a", "#ff8a1a", "#ffe04a"][k], s = 1 - k * 0.27;
    g.beginPath(); g.moveTo(150 - 110 * s, 395);
    for (let i = 0; i <= 8; i++) { const x = 150 - 110 * s + (i / 8) * 220 * s, y = 395 - (i % 2 ? 330 : 190) * s - 30 * Math.sin(t * 6.283 * 2 + i * 1.7 + k); g.lineTo(x, y); }
    g.lineTo(150 + 110 * s, 395); g.closePath(); g.fillStyle = col; g.fill();
  }
};
/** a flying arrow with speed lines (points left), 400 x 200 */
export const fxArrow = (p: Pen) => {
  p.stroke([[40, 100], [330, 100]], 8, "#6a4228");
  p.poly([[20, 100], [60, 80], [60, 120]], "#c8c8d0", 4);
  p.poly([[330, 100], [380, 76], [370, 100], [380, 124]], "#e8452c", 4);
  for (let i = 0; i < 3; i++) p.stroke([[150 + i * 60, 60 + i * 30], [260 + i * 40, 60 + i * 30]], 4, "#ffffff");
};
