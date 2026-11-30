// The sets of Day 106 as static batches plus the few moving parts:
// - ashram: the Pandavas' forest hermitage. A leaf hut on a mud plinth (bamboo posts, a steep thatched roof), a clay
//   hearth of three stones with the magic copper pot (food heaped in it while it is full, the one grain on the rim),
//   leaf plates, banana plants, a ring of big round forest trees and a dirt path coming in from the right.
// - river: the bank where the disciples bathe: sand, three ghat steps, the water, reeds, trees on the far bank.
// - map: the same forest as a toy model for the "You see" beat: a tiny hut, a tiny river, a golden line between them
//   and a crowd of tiny sage dots that light up when the line reaches them.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, Ray, setSight } from "./build";
import { ctex, rep, grassHD } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, resetSolids } from "./solids";
import { V3, HUT, HEARTH, POT, RIM, PATH, TREES, BANANAS, RIV, MAP, MAP_HUT, MAP_RIVER, O } from "./layout";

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

// ---------------- painted textures ----------------
const dirtTex = () => ctex("forestDirt", 512, 512, (g, r) => {
  g.fillStyle = "#9a6a3e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,214,160,0.12)" : "rgba(60,30,10,0.16)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 3); }
  for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(70,110,40,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 20, 4 + r() * 8, r() * 3, 0, 7); g.fill(); } // leaf litter
});
const sandTex = () => ctex("riverSand", 512, 512, (g, r) => {
  g.fillStyle = "#e0c088"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,230,0.18)" : "rgba(120,80,30,0.12)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2); }
});
const waterTex = () => ctex("riverWater", 1024, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#2a8ad0"); gr.addColorStop(1, "#3ab0d8"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineCap = "round";
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 512, w = 20 + r() * 60; g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke(); }
});
const thatchTex = () => ctex("thatch", 512, 512, (g, r) => {
  g.fillStyle = "#c89a4a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { const x = r() * 512, y = r() * 512, L = 30 + r() * 50; g.strokeStyle = r() < 0.5 ? "rgba(255,230,150,0.35)" : "rgba(90,55,15,0.35)"; g.lineWidth = 2 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y + L); g.stroke(); }
  g.fillStyle = "rgba(90,55,15,0.3)"; for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 512, 6); // the tied rows
});
const mudTex = () => ctex("mudWall", 512, 512, (g, r) => {
  g.fillStyle = "#b8784a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * 512, rad = 20 + r() * 80, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, i % 2 ? "rgba(255,220,180,0.1)" : "rgba(60,20,0,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.fillStyle = "#f6efe0"; for (let i = 0; i < 14; i++) { const x = 24 + i * 36; g.beginPath(); g.arc(x, 470, 6, 0, 7); g.fill(); } // a rice-flour dot border
});
const mapTex = () => ctex("mapForest", 1024, 1024, (g, r) => {
  g.fillStyle = "#4a8a3a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? "rgba(160,220,110,0.14)" : "rgba(10,40,20,0.14)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 4 + r() * 16, 0, 7); g.fill(); }
});

// ---------------- the hero prop: the magic copper pot ----------------
/** the akshaya patra: a round-bellied copper pot with a rolled rim (origin at its foot) */
export const potMesh = () => {
  const g = new THREE.Group();
  const cu = lam("copperPot", () => ({ color: "#d8743a", emissive: "#3a1004" })), rimM = lam("copperRim", () => ({ color: "#f0a05a", emissive: "#40180a" }));
  const prof: THREE.Vector2[] = [];
  const R = POT.r, H = POT.h;
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI; prof.push(new THREE.Vector2(0.12 + (R - 0.12) * Math.sin(a) + (i > 12 ? (i - 12) * 0.012 : 0), (H * 0.86 * (1 - Math.cos(a))) / 2)); }
  prof.push(new THREE.Vector2(R * 0.74, H * 0.92), new THREE.Vector2(R * 0.8, H));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), cu); g.add(body);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R * 0.8, 0.028, 8, 32).rotateX(Math.PI / 2), rimM); rim.position.y = H; g.add(rim);
  // two etched bands that catch the light
  for (const y of [0.22, 0.4]) { const bd = new THREE.Mesh(new THREE.TorusGeometry(R * (y < 0.3 ? 0.96 : 0.98), 0.008, 6, 40).rotateX(Math.PI / 2), rimM); bd.position.y = y * H / 0.62 * 0.62; g.add(bd); }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
};
/** a big round forest tree: a trunk and three lumpy crowns (ink outlines catch every lump) */
const tree = (b: Batch, x: number, z: number, s: number, k: number) => {
  const trunk = lam("treeTrunk", () => ({ color: "#6a4228" }));
  const crowns = [lam("crownA", () => ({ color: "#2f8a3a" })), lam("crownB", () => ({ color: "#3fa046" })), lam("crownC", () => ({ color: "#278032" }))];
  cylN(b, trunk, x, 0, z, 0.22 * s, 2.4 * s, 9, 0.16 * s);
  addSolid([x - 0.25 * s, 0, z - 0.25 * s], [x + 0.25 * s, 2.4 * s, z + 0.25 * s], "cyl");
  const lumps: [number, number, number, number][] = [[0, 3.2, 0, 1.35], [-0.8, 2.75, 0.3, 0.95], [0.85, 2.85, -0.2, 1.0], [0.1, 3.9, -0.2, 0.85]];
  lumps.forEach(([dx, dy, dz, r], i) => b.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + dx * s, dy * s, z + dz * s), crowns[(i + k) % 3]));
};
/** a banana plant: a short trunk and six big drooping leaves */
const banana = (b: Batch, x: number, z: number, s = 1) => {
  const leaf = lam("bananaLeaf", () => ({ color: "#4ab03a", side: THREE.DoubleSide })), stem = lam("bananaStem", () => ({ color: "#7a9a3a" }));
  cylN(b, stem, x, 0, z, 0.1 * s, 1.5 * s, 8, 0.08 * s);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.4, L = 1.5 * s;
    const geo = new THREE.PlaneGeometry(L, 0.45 * s, 6, 1), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const u = (pos.getX(i) + L / 2) / L; pos.setY(i, pos.getY(i) * (1 - u * 0.5)); pos.setZ(i, 0.5 * u - 1.1 * u * u); }
    geo.translate(L / 2, 0, 0); geo.rotateX(-Math.PI / 2); geo.computeVertexNormals();
    b.add(geo, leaf, new THREE.Matrix4().makeRotationY(a).premultiply(new THREE.Matrix4().makeTranslation(x, 1.45 * s, z)));
  }
};
/** a leaf plate on the ground with a small heap of rice */
const leafPlate = (b: Batch, x: number, z: number, rice: boolean) => {
  b.add(new THREE.CircleGeometry(0.22, 18).rotateX(-Math.PI / 2).translate(x, 0.03, z), lam("leafPlate", () => ({ color: "#3a9a3a" })));
  if (rice) b.add(new THREE.SphereGeometry(0.1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).translate(x, 0.035, z), lam("riceHeap", () => ({ color: "#fbf6e8" })));
};

export type Parts = {
  /** the hearth fire under the pot (scaled by story.ts fireAt) */
  fire: THREE.Mesh; fireMat: THREE.MeshBasicMaterial;
  /** the heaped food in the pot (shown while it is full) and the one grain on the rim (shown once it is empty) */
  food: THREE.Object3D; grain: THREE.Mesh; grainMat: THREE.MeshBasicMaterial;
  /** night glows (the hut's oil lamp) */
  lampMats: THREE.MeshBasicMaterial[];
  /** the map: the golden line from the tiny hut to the tiny river (draw range 0..1 by story.ts), the tiny sages' dots */
  mapLine: THREE.Mesh; mapLineN: number; mapDots: THREE.InstancedMesh; mapDotMat: THREE.MeshBasicMaterial;
  /** the river water (its texture scrolls) */
  water: THREE.Texture;
};

export const buildHome = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Parts => {
  setSight(rays);
  resetSolids();
  void kit;
  const b = new Batch();
  const M = {
    dirt: lam("dirt", () => ({ map: rep(dirtTex(), 6, 6) })),
    grass: lam("grass", () => ({ map: rep(grassHD(), 8, 8) })),
    sand: lam("sand", () => ({ map: rep(sandTex(), 6, 3) })),
    mud: lam("mud", () => ({ map: rep(mudTex(), 2, 1) })),
    thatch: lam("thatch", () => ({ map: rep(thatchTex(), 3, 2), side: THREE.DoubleSide })),
    bamboo: lam("bamboo", () => ({ color: "#c8a85a" })),
    stone: lam("hearthStone", () => ({ color: "#6a625a" })),
    ghat: lam("ghatStone", () => ({ color: "#c8b8a0" })),
    reed: lam("reed", () => ({ color: "#6aa83a" })),
    wood: lam("logWood", () => ({ color: "#7a4a2a" })),
  };
  const lampMats: THREE.MeshBasicMaterial[] = [];

  // ================= ashram =================
  floor(b, M.grass, -30, 30, -30, 30, 0.0);
  // the clearing (dirt, 2 cm above the grass: no z-fight) and the path coming in from the right
  b.add(new THREE.CircleGeometry(7.5, 40).rotateX(-Math.PI / 2).translate(-1.0, 0.02, -2.0), M.dirt); addPlate(-8.5, 6.5, -9.5, 5.5, 0.0);
  b.add(new THREE.PlaneGeometry(PATH.x1 - PATH.x0, PATH.w).rotateX(-Math.PI / 2).translate((PATH.x0 + PATH.x1) / 2, 0.021, PATH.z), M.dirt);
  // the hut: plinth, mud back wall, bamboo posts, the steep thatched roof (open at the front)
  box(b, M.mud, HUT.x0, 0, HUT.z0, HUT.x1, HUT.y, HUT.z1, 2); addPlate(HUT.x0, HUT.x1, HUT.z0, HUT.z1, HUT.y);
  box(b, M.mud, HUT.x0, HUT.y, HUT.z0, HUT.x1, 1.9, HUT.z0 + 0.18, 2);
  box(b, M.mud, HUT.x0, HUT.y, HUT.z0, HUT.x0 + 0.18, 1.9, HUT.z1 - 1.2, 2);
  for (const px of [HUT.x0 + 0.1, (HUT.x0 + HUT.x1) / 2, HUT.x1 - 0.1]) cylN(b, M.bamboo, px, HUT.y, HUT.z1 - 0.1, 0.06, 1.95, 8);
  { const cx = (HUT.x0 + HUT.x1) / 2, cz = (HUT.z0 + HUT.z1) / 2, w = HUT.x1 - HUT.x0 + 0.9, d = HUT.z1 - HUT.z0 + 1.0;
    for (const s of [-1, 1]) { const geo = new THREE.PlaneGeometry(w, Math.hypot(d / 2, HUT.h - 2.0)); geo.rotateX(-Math.PI / 2 + s * Math.atan2(HUT.h - 2.0, d / 2)); geo.translate(cx, (HUT.h + 2.0) / 2, cz + (s * d) / 4); b.add(geo, M.thatch); }
    // the gable ends (triangles of thatch)
    for (const x of [HUT.x0 - 0.45, HUT.x1 + 0.45]) { const g = new THREE.BufferGeometry().setFromPoints([V(x, 2.0, cz - d / 2), V(x, 2.0, cz + d / 2), V(x, HUT.h, cz)]); g.computeVertexNormals(); b.add(g, M.thatch); } }
  // inside the hut: a rolled mat and two clay pots
  cylN(b, lam("mat", () => ({ color: "#d8b86a" })), HUT.x0 + 1.0, HUT.y + 0.12, HUT.z0 + 0.6, 0.12, 1.2, 10);
  for (let k = 0; k < 2; k++) cylN(b, lam("clayPot", () => ({ color: "#a8522a" })), HUT.x1 - 0.6 - 0.4 * k, HUT.y, HUT.z0 + 0.5, 0.18 - 0.03 * k, 0.32, 14, 0.12);
  // the oil lamp at the hut post (glows at night)
  { const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.2, 0.9) }); lampMats.push(lm);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6).scale(1, 1.6, 1), lm); fl.position.set(HUT.x1 - 0.1, HUT.y + 1.25, HUT.z1 + 0.02); fl.layers.set(NOINK); root.add(fl);
    cylN(b, M.ghat, HUT.x1 - 0.1, HUT.y + 1.12, HUT.z1 + 0.02, 0.06, 0.08, 10, 0.04); }
  // the hearth: three stones, two logs, the copper pot
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 0.5; box(b, M.stone, HEARTH[0] + Math.cos(a) * 0.3 - 0.11, 0, HEARTH[2] + Math.sin(a) * 0.3 - 0.11, HEARTH[0] + Math.cos(a) * 0.3 + 0.11, POT.base, HEARTH[2] + Math.sin(a) * 0.3 + 0.11, 1); }
  for (const a of [0.3, 2.1]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8).rotateZ(Math.PI / 2).rotateY(a).translate(HEARTH[0], 0.06, HEARTH[2]), M.wood);
  const pot = potMesh(); pot.position.set(HEARTH[0], POT.base, HEARTH[2]); root.add(pot);
  addSolid([HEARTH[0] - POT.r, 0, HEARTH[2] - POT.r], [HEARTH[0] + POT.r, POT.base + POT.h, HEARTH[2] + POT.r], "cyl");
  // the heaped rice in the pot (full), and the one grain on the rim (glows once the pot is empty)
  const food = new THREE.Group();
  { const rice = new THREE.Mesh(new THREE.SphereGeometry(POT.r * 0.78, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1), lam("potRice", () => ({ color: "#fffaf0", emissive: "#2a2418" })));
    rice.position.set(HEARTH[0], POT.base + POT.h - 0.02, HEARTH[2]); rice.castShadow = true; food.add(rice); root.add(food); }
  const grainMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.4, 1.8) });
  const grain = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 6).scale(1.9, 0.9, 0.9), grainMat);
  grain.position.set(...RIM); grain.rotation.y = 0.6; grain.layers.set(NOINK); root.add(grain);
  // the fire (an additive cone, scaled per frame)
  const fireMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.4, 0.35), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 14, 1, true), fireMat); fire.position.set(HEARTH[0], 0.17, HEARTH[2]); fire.layers.set(NOINK); root.add(fire);
  // leaf plates where the Pandavas ate (rice on them)
  for (let k = 0; k < 6; k++) leafPlate(b, -2.4 + k * 0.75, 0.2 + (k % 2) * 0.25, k < 5);
  for (const [x, , z] of BANANAS) banana(b, x, z, 1 + 0.1 * (x > 0 ? 1 : 0));
  TREES.forEach(([x, z, s], i) => tree(b, x, z, s * 0.62, i));
  // a few logs to sit on
  b.add(new THREE.CylinderGeometry(0.16, 0.16, 1.6, 10).rotateZ(Math.PI / 2).translate(-2.0, 0.16, 1.4), M.wood); addSolid([-2.8, 0, 1.24], [-1.2, 0.32, 1.56], "prop");

  // ================= river =================
  const rx = O.river[0], rz = O.river[2];
  floor(b, M.sand, rx - 30, rx + 30, rz + RIV.z1, rz + 20, 0.0);
  floor(b, M.grass, rx - 30, rx + 30, rz - 30, rz + RIV.z0, 0.0);
  const water = rep(waterTex(), 3, 1);
  { const wm = new THREE.MeshLambertMaterial({ map: water, emissive: new THREE.Color("#0a3048") });
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(60, RIV.z1 - RIV.z0 + 0.6).rotateX(-Math.PI / 2), wm); wp.position.set(rx, -0.12, rz + (RIV.z0 + RIV.z1) / 2); wp.receiveShadow = true; root.add(wp);
    b.add(new THREE.BoxGeometry(60, 0.6, RIV.z1 - RIV.z0).translate(rx, -0.45, rz + (RIV.z0 + RIV.z1) / 2), lam("riverBed", () => ({ color: "#1a5a7a" }))); }
  // ghat steps down into the water along the near bank
  for (let k = 0; k < RIV.steps; k++) box(b, M.ghat, rx - 6, -0.12 + (RIV.steps - k) * 0.0, rz + RIV.z1 - 0.5 * (k + 1), rx + 6, 0.0 - 0.06 * k, rz + RIV.z1 - 0.5 * k, 2);
  for (let k = 0; k < 40; k++) { const x = rx - 28 + k * 1.4 + Math.sin(k * 7.1) * 0.5; if (Math.abs(x - rx) < 7) continue; for (let j = 0; j < 4; j++) cylN(b, M.reed, x + j * 0.08, -0.1, rz + RIV.z1 - 0.1 + Math.sin(k + j) * 0.15, 0.015, 0.9 + 0.3 * Math.sin(k * 3 + j), 5, 0.006); }
  [[-9, -12, 2.6], [-2, -13, 3.0], [6, -12.5, 2.8], [13, -11.5, 2.4], [-15, -11, 2.8], [19, -12, 2.6], [-13, 6, 2.6], [12, 7, 2.6]].forEach(([x, z, s], i) => tree(b, rx + x, rz + z, s * 0.62, i));

  // ================= map (toy forest) =================
  const mx = O.map[0], mz = O.map[2];
  floor(b, lam("mapGround", () => ({ map: mapTex() })), mx - MAP.half * 2, mx + MAP.half * 2, mz - MAP.half * 2, mz + MAP.half * 2, 0.0);
  b.add(new THREE.BoxGeometry(MAP.half * 4, 0.1, 2.0).translate(mx, 0.03, MAP_RIVER[2]), lam("mapRiver", () => ({ color: "#3aa0d8", emissive: "#0a3050" })));
  for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = 2.5 + (i % 9) * 1.6, x = mx + Math.cos(a) * r, z = mz + Math.sin(a) * r;
    if (Math.abs(z - MAP_RIVER[2]) < 1.6 || Math.hypot(x - MAP_HUT[0], z - MAP_HUT[2]) < 1.6) continue;
    tree(b, x, z, 0.22 + 0.06 * (i % 3), i); }
  // the tiny hut
  box(b, M.mud, MAP_HUT[0] - 0.5, 0, MAP_HUT[2] - 0.4, MAP_HUT[0] + 0.5, 0.45, MAP_HUT[2] + 0.4, 1);
  b.add(new THREE.ConeGeometry(0.75, 0.6, 4).rotateY(Math.PI / 4).translate(MAP_HUT[0], 0.75, MAP_HUT[2]), M.thatch);
  // the golden line: hut -> an arc over the trees -> down to the tiny river
  const pts = [V(MAP_HUT[0], 1.4, MAP_HUT[2]), V(MAP_HUT[0] + 2.2, 3.6, MAP_HUT[2] - 1.2), V((MAP_HUT[0] + MAP_RIVER[0]) / 2, 4.4, (MAP_HUT[2] + MAP_RIVER[2]) / 2),
    V(MAP_RIVER[0] - 1.5, 2.6, MAP_RIVER[2] + 0.4), V(MAP_RIVER[0], 0.5, MAP_RIVER[2] + 1.2)];
  const lineGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.09, 10);
  const mapLine = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 0.5) })); mapLine.layers.set(NOINK); mapLine.frustumCulled = false; root.add(mapLine);
  // the tiny sages along the near bank of the tiny river: 160 saffron dots that light up gold
  const mapDotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1) });
  const mapDots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), mapDotMat, 160);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 160; i++) { const x = MAP_RIVER[0] - 7 + (i % 40) * 0.36 + Math.sin(i * 3.7) * 0.08, z = MAP_RIVER[2] + 1.3 + Math.floor(i / 40) * 0.3 + Math.sin(i * 1.3) * 0.06;
    m4.makeTranslation(x, 0.12, z); mapDots.setMatrixAt(i, m4); mapDots.setColorAt(i, new THREE.Color("#e8742a")); }
  mapDots.layers.set(NOINK); mapDots.frustumCulled = false; root.add(mapDots);

  b.build(root);
  return { fire, fireMat, food, grain, grainMat, lampMats, mapLine, mapLineN: lineGeo.index ? lineGeo.index.count : lineGeo.attributes.position.count, mapDots, mapDotMat, water };
};
export type { V3 };
