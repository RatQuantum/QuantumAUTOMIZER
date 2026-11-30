// Day 106 cast (our own, code-drawn) and the story effects: speech pops, the curse fire, Krishna's arrival burst, the
// grain glint, the "full belly" pops over the sages, and the "?" pop. Krishna is clearly masculine (memory rule):
// blue skin, a gold crown with a peacock feather, a yellow dhoti, a moustache-free young man's face, broad build.
import { Pen, Outfit, INK } from "./toon";

export const KRISHNA: Outfit = { jacket: "#f2b830", pants: "#f2b830", boots: "#3a6ad8", jarik: "#f2c030", jarikPlain: true, sash: "#c8262a", hat: "crown", plume: "#2aa05a",
  skin: "#4a7ae0", pearls: true, build: "tall" };
/** Meera: a cream sari with a saffron border, hair in a bun, a tulsi-bead necklace */
export const MEERA: Outfit = { jacket: "#f6efe0", pants: "#f6efe0", boots: "#7a3a20", dress: "#f8f2e4", sash: "#f07a1a", hat: "hair", hair: "#1a1418", hairdo: "bun", skin: "#e8b08a", pearls: true };
export const MAID: Outfit = { jacket: "#2a8a8a", pants: "#2a8a8a", boots: "#7a3a20", dress: "#3a9a9a", sash: "#e8b030", hat: "hair", hair: "#1a1418", hairdo: "braid", skin: "#d8a070" };
export const RANA: Outfit = { jacket: "#7a2a8a", pants: "#4a1a5a", boots: "#2a1a1a", jarik: "#8a3a9a", jarikPlain: true, sash: "#f2b630", hat: "crown", hair: "#1a1418", moustache: "#1a1418", chops: "#1a1418", skin: "#d8a070", pearls: true, build: "stout" };
export const MESSENGER: Outfit = { jacket: "#c8262a", pants: "#f6f3ea", boots: "#5a3a2a", jarik: "#f6f3ea", jarikPlain: true, hat: "blangkon", cap: "#e8b030", hair: "#1a1418", moustache: "#1a1418", skin: "#c8905a" };
export const COURTIER = (v: number): Outfit => ({ jacket: ["#3a6ab0", "#e8742a", "#2f8a4a", "#c8326a", "#7a4ac8"][v % 5], pants: "#f6f3ea", boots: "#5a3a2a", jarik: "#f6f3ea", jarikPlain: true,
  hat: "blangkon", cap: ["#f2b630", "#c8262a", "#f6f3ea", "#e8742a", "#2a8a8a"][v % 5], hair: "#1a1418", moustache: "#1a1418", skin: ["#d8a070", "#c8905a", "#e0a878", "#c89060", "#d8a878"][v % 5] });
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
/** poison bubbles rising (green), phase t, 300 x 300 */
export const fxBubbles = (p: Pen, t: number) => {
  for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i / 6) % 1, x = 60 + ((i * 97) % 180), y = 270 - u * 230, r = 10 + (i % 3) * 7;
    p.g.globalAlpha = 1 - u; p.ell(x, y, r, r, i % 2 ? "#6ae04a" : "#3ab03a", 4); }
  p.g.globalAlpha = 1;
};
/** music notes drifting up, phase t, 300 x 300 */
export const fxNotes = (p: Pen, t: number) => {
  const g = p.g;
  for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1, x = 60 + i * 80 + 20 * Math.sin(u * 6 + i), y = 260 - u * 220;
    g.globalAlpha = Math.min(1, (1 - u) * 2); p.ell(x, y, 20, 15, "#ffd23a", 5); p.stroke([[x + 18, y - 2], [x + 18, y - 70]], 7, "#ffd23a"); p.stroke([[x + 18, y - 2], [x + 18, y - 70]], 2, INK);
    p.stroke([[x + 18, y - 70], [x + 42, y - 52]], 7, "#ffd23a"); }
  g.globalAlpha = 1;
};
