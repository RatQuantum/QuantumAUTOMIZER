// The set of Day 108 and its moving parts: the Kuru dice hall (a polished marble floor, two rows of red pillars with gold
// capitals, cusped arches on the back wall, hanging lamps, banners), the throne dais with its golden throne, the low table
// with the cross-shaped dice board and two long dice that roll on "dice", and the miracle: the sari as a live ribbon from
// Draupadi's shoulder to Dushasana's hands (its colour changes on every tug) and a heap of folded cloth that grows round
// him, colour after colour (story.ts tugsAt).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, Ray, setSight } from "./build";
import { ctex, rep } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, resetSolids } from "./solids";
import { HALL, DAIS, PILLAR_X, PILLAR_Z, DICE, DRAUPADI_AT, DUSH_AT } from "./layout";
import { ShotDef, SH, DICEW, tugsAt, clothOn, yankAt, pulling, SARI_COLS, FELL } from "./story";

const box = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 2) =>
  addSolid([x0, y0, z0], [x1, y1, z1]) && b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);
const boxN = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);
const cylN = (b: Batch, m: THREE.Material, x: number, y0: number, z: number, r: number, h: number, seg = 16, r2 = r) =>
  b.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y0 + h / 2, z), m);
const floor = (b: Batch, m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number) => {
  addPlate(x0, x1, z0, z1, y);
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), m);
};

const marbleTex = () => ctex("hallMarble", 512, 512, (g, r) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#e8dcc8" : "#7a2a2a"; g.fillRect(i * 128, j * 128, 128, 128); }
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(r() * 512, r() * 512); g.bezierCurveTo(r() * 512, r() * 512, r() * 512, r() * 512, r() * 512, r() * 512); g.stroke(); }
  g.strokeStyle = "#c8a040"; g.lineWidth = 4; for (let k = 0; k <= 512; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
});
const wallTex = () => ctex("hallWall", 512, 512, (g, r) => {
  g.fillStyle = "#e8c08a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 50; i++) { const x = r() * 512, y = r() * 512, rad = 20 + r() * 80, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(120,60,20,0.08)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.fillStyle = "#b8302a"; g.fillRect(0, 470, 512, 42); g.fillStyle = "#e8b030"; g.fillRect(0, 462, 512, 8);
  g.strokeStyle = "#a8602a"; g.lineWidth = 6; for (let x = 32; x < 512; x += 128) { g.beginPath(); g.moveTo(x, 460); g.lineTo(x, 300); g.arc(x + 32, 300, 32, Math.PI, 0); g.lineTo(x + 64, 460); g.stroke(); } // painted niches
});
const boardTex = () => ctex("chaupar", 512, 512, (g) => {
  g.fillStyle = "#2a1a3a"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#c8302a"; g.fillRect(192, 0, 128, 512); g.fillRect(0, 192, 512, 128);
  g.strokeStyle = "#f2c040"; g.lineWidth = 4;
  for (let k = 0; k <= 8; k++) { const y = k * 24; g.strokeRect(192, y, 128, 24); g.strokeRect(192, 512 - y - 24, 128, 24); g.strokeRect(y, 192, 24, 128); g.strokeRect(512 - y - 24, 192, 24, 128); }
  g.fillStyle = "#f2c040"; g.beginPath(); g.arc(256, 256, 40, 0, 7); g.fill();
});
const bannerTex = (col: string) => ctex("banner" + col, 128, 512, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 128, 512); g.fillStyle = "#f2c040"; g.fillRect(0, 0, 128, 18); g.fillRect(10, 0, 8, 512); g.fillRect(110, 0, 8, 512);
  g.beginPath(); g.arc(64, 200, 34, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(64, 200, 22, 0, 7); g.fill();
  g.fillStyle = "#f2c040"; g.beginPath(); g.moveTo(0, 512); g.lineTo(64, 440); g.lineTo(128, 512); g.fill();
});

export type Parts = { update: (id: number, f: number, s: ShotDef, night: boolean) => void };

export const buildHome = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Parts => {
  setSight(rays);
  resetSolids();
  void kit;
  const b = new Batch();
  const M = {
    floor: lam("marble", () => ({ map: rep(marbleTex(), 6, 6) })),
    wall: lam("hallWall", () => ({ map: rep(wallTex(), 4, 1) })),
    pillar: lam("pillarRed", () => ({ color: "#a8262a" })),
    gold: lam("gold", () => ({ color: "#f2b830", emissive: "#3a2400" })),
    dais: lam("dais", () => ({ color: "#e8dcc8" })),
    carpet: lam("carpet", () => ({ color: "#7a1a3a" })),
    wood: lam("darkWood", () => ({ color: "#4a2a1a" })),
    ceiling: lam("ceiling", () => ({ color: "#5a2a2a" })),
  };
  const lampMats: THREE.MeshBasicMaterial[] = [];
  floor(b, M.floor, HALL.x0, HALL.x1, HALL.z0, HALL.z1, 0.0);
  // walls (back, left, right) with the painted niches, the ceiling
  box(b, M.wall, HALL.x0, 0, HALL.z0 - 0.3, HALL.x1, HALL.h, HALL.z0, 2);
  box(b, M.wall, HALL.x0 - 0.3, 0, HALL.z0, HALL.x0, HALL.h, HALL.z1, 2);
  box(b, M.wall, HALL.x1, 0, HALL.z0, HALL.x1 + 0.3, HALL.h, HALL.z1, 2);
  boxN(b, M.ceiling, HALL.x0 - 0.3, HALL.h, HALL.z0 - 0.3, HALL.x1 + 0.3, HALL.h + 0.3, HALL.z1);
  // the dais across the back, steps, the golden throne with a red cushion and a canopy
  box(b, M.dais, HALL.x0, 0, DAIS.z0, HALL.x1, DAIS.y, DAIS.z1, 2); addPlate(HALL.x0, HALL.x1, DAIS.z0, DAIS.z1, DAIS.y);
  for (let k = 0; k < 2; k++) box(b, M.dais, -3.5, 0, DAIS.z1 + k * 0.35, 3.5, DAIS.y - (k + 1) * 0.2, DAIS.z1 + (k + 1) * 0.35, 2);
  { const tx = 0, tz = -9.0, y = DAIS.y;
    box(b, M.gold, tx - 0.8, y, tz - 0.5, tx + 0.8, y + 0.5, tz + 0.5, 1);
    boxN(b, M.carpet, tx - 0.65, y + 0.5, tz - 0.4, tx + 0.65, y + 0.62, tz + 0.4);
    boxN(b, M.gold, tx - 0.8, y + 0.5, tz - 0.55, tx + 0.8, y + 2.2, tz - 0.4);
    b.add(new THREE.CircleGeometry(0.8, 24, 0, Math.PI).translate(tx, y + 2.2, tz - 0.47), M.gold);
    for (const s of [-1, 1]) boxN(b, M.gold, tx + s * 0.8 - 0.08, y + 0.5, tz - 0.5, tx + s * 0.8 + 0.08, y + 1.0, tz + 0.5);
    for (const s of [-1, 1]) cylN(b, M.gold, tx + s * 1.3, y, tz + 0.3, 0.06, 3.6, 8);
    b.add(new THREE.ConeGeometry(1.8, 0.8, 4, 1, true).rotateY(Math.PI / 4).translate(tx, y + 4.0, tz - 0.1), M.carpet); }
  // carpet runner from the doors to the dais
  b.add(new THREE.PlaneGeometry(2.2, HALL.z1 - DAIS.z1 - 0.8).rotateX(-Math.PI / 2).translate(0, 0.012, (HALL.z1 + DAIS.z1 + 0.8) / 2), M.carpet);
  // two rows of pillars with gold bases and capitals
  for (const x of [-PILLAR_X, PILLAR_X]) for (const z of PILLAR_Z) {
    cylN(b, M.gold, x, 0, z, 0.42, 0.3, 16, 0.38);
    cylN(b, M.pillar, x, 0.3, z, 0.3, HALL.h - 0.9, 16, 0.26);
    cylN(b, M.gold, x, HALL.h - 0.6, z, 0.3, 0.6, 16, 0.5);
    addSolid([x - 0.42, 0, z - 0.42], [x + 0.42, HALL.h, z + 0.42], "cyl");
  }
  // banners on the back wall, hanging oil lamps between the pillars
  ["#7a1a3a", "#1a3a7a", "#7a1a3a", "#1a3a7a", "#7a1a3a"].forEach((c, i) => { const m = new THREE.MeshLambertMaterial({ map: bannerTex(c), side: THREE.DoubleSide }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 3.4), m); p.position.set(-6.4 + i * 3.2, 3.9, HALL.z0 + 0.05); root.add(p); });
  for (const x of [-PILLAR_X + 1.2, PILLAR_X - 1.2]) for (const z of [-4, -1, 2, 5]) {
    cylN(b, M.gold, x, 3.6, z, 0.012, HALL.h - 3.6, 4);
    b.add(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(x, 3.6, z), M.gold);
    const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.2, 0.9) }); lampMats.push(lm);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6).scale(1, 1.7, 1), lm); fl.position.set(x, 3.68, z); fl.layers.set(NOINK); root.add(fl);
  }
  // the dice table: a low table with the cross-shaped board
  { const [x, , z] = DICE;
    box(b, M.wood, x - 0.7, 0, z - 0.7, x + 0.7, 0.32, z + 0.7, 1);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: boardTex() })); bd.position.set(x, 0.325, z); bd.receiveShadow = true; root.add(bd);
    for (const s of [-1, 1]) boxN(b, M.carpet, x + s * 1.1 - 0.35, 0, z - 0.35, x + s * 1.1 + 0.35, 0.12, z + 0.35); } // floor cushions
  b.build(root);

  // ---- the dice (long four-sided pasa) ----
  const diceM = lam("dice", () => ({ color: "#f6efe0" })), dotM = lam("diceDot", () => ({ color: "#1a1418" }));
  const dice = [0, 1].map((i) => { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.05), diceM); d.castShadow = true; g.add(d);
    for (let k = -1; k <= 1; k++) { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 4), dotM); dot.position.set(k * 0.06, 0.026, 0); g.add(dot); }
    root.add(g); void i; return g; });

  // ---- the sari ribbon (a strip rebuilt per frame) and the heap of folded cloth ----
  const SEG = 24;
  const rg = new THREE.BufferGeometry(); const rpos = new Float32Array((SEG + 1) * 2 * 3); rg.setAttribute("position", new THREE.BufferAttribute(rpos, 3));
  const ruv = new Float32Array((SEG + 1) * 2 * 2); for (let i = 0; i <= SEG; i++) { ruv.set([i / SEG, 0, i / SEG, 1], i * 4); } rg.setAttribute("uv", new THREE.BufferAttribute(ruv, 2));
  const idx: number[] = []; for (let i = 0; i < SEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } rg.setIndex(idx);
  const borderTex = ctex("sariBorder", 256, 64, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#f2c040"; g.fillRect(0, 0, 256, 9); g.fillRect(0, 55, 256, 9);
    for (let x = 8; x < 256; x += 32) { g.beginPath(); g.arc(x, 32, 5, 0, 7); g.fill(); } });
  borderTex.wrapS = THREE.RepeatWrapping; borderTex.repeat.set(6, 1);
  const rm = new THREE.MeshLambertMaterial({ map: borderTex, side: THREE.DoubleSide, color: new THREE.Color(SARI_COLS[0]), emissive: new THREE.Color(SARI_COLS[0]), emissiveIntensity: 0.45 });
  const ribbon = new THREE.Mesh(rg, rm); ribbon.castShadow = true; ribbon.frustumCulled = false; root.add(ribbon);
  const heap: THREE.Mesh[] = [];
  const slabGeo = new THREE.BoxGeometry(0.95, 0.13, 0.62);
  for (let i = 0; i < 44; i++) {
    const m = new THREE.MeshLambertMaterial({ map: borderTex, color: new THREE.Color(SARI_COLS[i % SARI_COLS.length]), emissive: new THREE.Color(SARI_COLS[i % SARI_COLS.length]), emissiveIntensity: 0.3 });
    const s = new THREE.Mesh(slabGeo, m); s.castShadow = true; s.receiveShadow = true;
    // a rough cone: rings of slabs, each layer smaller and higher
    const layer = Math.floor(Math.sqrt(i * 1.3)), ring = i - Math.floor(layer * layer / 1.3), n = Math.max(1, 7 - layer), a = (ring / n) * Math.PI * 2 + layer * 0.7;
    const r = Math.max(0, 1.1 - layer * 0.2);
    s.position.set(DUSH_AT[0] + 1.2 + Math.cos(a) * r, 0.07 + layer * 0.13, DUSH_AT[2] - 0.7 + Math.sin(a) * r * 0.8); s.rotation.y = a * 1.7 + i;
    s.visible = false; root.add(s); heap.push(s);
  }
  const shoulder = V(DRAUPADI_AT[0] + 0.24, 0.98, DRAUPADI_AT[2] + 0.04), hands = V(0, 0, 0), p = V(0, 0, 0);

  return {
    update: (id, f, s, night) => {
      void s;
      for (const m of lampMats) m.color.setRGB(3.4, 2.2, 0.9).multiplyScalar(night ? 1.3 : 0.8);
      // the dice: thrown on "dice" (tumble for 14 f, then rest)
      dice.forEach((d, i) => { const n = id === SH.dice ? f - DICEW : 99, u = Math.min(1, Math.max(0, n / 14));
        d.position.set(DICE[0] - 0.2 + i * 0.3 + 0.25 * u, 0.36 + (n >= 0 && n < 14 ? 0.35 * Math.sin(Math.PI * u) : 0), DICE[2] + 0.2 - 0.3 * u + i * 0.08);
        d.rotation.set(n >= 0 && n < 14 ? n * 0.9 + i : 1.57 * (i + 1), 0.4 + i * 0.7 + 2 * u, n >= 0 && n < 14 ? n * 0.6 : 0); });
      // the ribbon: shoulder -> a sag -> his hands (jerking back on each tug)
      const on = clothOn(id, f); ribbon.visible = on;
      const tugs = tugsAt(id, f), yk = pulling(id, f) ? yankAt(f) : 0, fallen = id === SH.sari && f >= FELL;
      if (on) {
        hands.set(DUSH_AT[0] - 0.34 + 0.12 * yk, 0.92 + 0.03 * yk - (fallen ? 0.8 : 0), DUSH_AT[2] + 0.06);
        rm.color.set(SARI_COLS[tugs % SARI_COLS.length]); rm.emissive.set(SARI_COLS[tugs % SARI_COLS.length]); borderTex.offset.x = pulling(id, f) ? (f * 0.04) % 1 : 0;
        for (let i = 0; i <= SEG; i++) {
          const u = i / SEG; p.lerpVectors(shoulder, hands, u); p.y -= (0.32 - 0.22 * yk) * Math.sin(Math.PI * u) + 0.02 * Math.sin(u * 14 + f * 0.6);
          const w = 0.11 + 0.03 * Math.sin(u * 9 + f * 0.3);
          rpos.set([p.x, p.y + w, p.z + 0.02 * Math.sin(u * 7)], i * 6); rpos.set([p.x, p.y - w, p.z - 0.02 * Math.sin(u * 7)], i * 6 + 3);
        }
        rg.attributes.position.needsUpdate = true; rg.computeVertexNormals(); rg.computeBoundingSphere();
      }
      const n = Math.min(heap.length, tugs);
      heap.forEach((h, i) => { h.visible = i < n; if (i === n - 1 && pulling(id, f)) h.position.y = 0.07 + Math.floor(Math.sqrt(i * 1.3)) * 0.13 + 0.2 * (1 - yk); });
    },
  };
};
