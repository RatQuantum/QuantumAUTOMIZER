// The sets of Day 109 and their moving parts:
// - river: the Yamuna bank at noon: grass, a sand strip, the water, trees; the lunch ring of leaf plates; the calves
//   grazing (3D, they vanish on "hid" and pop back on "became"); Brahma's pink lotus floating in the sky.
// - cave: a rocky hill with a dark mouth; inside, the calves lie asleep.
// - village: Vrindavan at dusk: thatched huts with mud walls, a dirt square, trees, calves by the huts, Brahma's lotus
//   over the roofs when he comes back.
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, setSight } from "./build";
import { ctex, rep, grassHD } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, resetSolids } from "./solids";
import { RIV, WATER_Y, CALVES, LOTUS, TREES, HUTS, O } from "./layout";
import { ShotDef, SH, calvesAt, lotusOn, AT } from "./story";

const cylN = (b: Batch, m: THREE.Material, x: number, y0: number, z: number, r: number, h: number, seg = 16, r2 = r) =>
  b.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y0 + h / 2, z), m);
const floor = (b: Batch, m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number) => {
  addPlate(x0, x1, z0, z1, y);
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), m);
};
const sandTex = () => ctex("bankSand", 512, 512, (g, r) => {
  g.fillStyle = "#d8b47a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,250,220,0.16)" : "rgba(110,70,30,0.14)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2); }
});
const dirtTex = () => ctex("villageDirt", 512, 512, (g, r) => {
  g.fillStyle = "#b08050"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,214,160,0.12)" : "rgba(60,30,10,0.16)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 3); }
});
const waterTex = () => ctex("yamunaClear", 1024, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#2a8ad0"); gr.addColorStop(1, "#3ab0d8"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineCap = "round";
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 512, w = 20 + r() * 60; g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke(); }
});
const rockTex = () => ctex("caveRock", 512, 512, (g, r) => {
  g.fillStyle = "#8a7a6a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 512, rad = 20 + r() * 70; g.fillStyle = r() < 0.5 ? "rgba(255,240,220,0.1)" : "rgba(40,30,20,0.15)"; g.beginPath(); g.ellipse(x, y, rad, rad * 0.6, r() * 3, 0, 7); g.fill(); }
});
const thatchTex = () => ctex("thatch", 512, 512, (g, r) => {
  g.fillStyle = "#c89a4a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { const x = r() * 512, y = r() * 512, L = 30 + r() * 50; g.strokeStyle = r() < 0.5 ? "rgba(255,230,150,0.35)" : "rgba(90,55,15,0.35)"; g.lineWidth = 2 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y + L); g.stroke(); }
});
const mudTex = () => ctex("mudWall", 512, 512, (g, r) => {
  g.fillStyle = "#c8885a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * 512, rad = 20 + r() * 80, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, i % 2 ? "rgba(255,220,180,0.1)" : "rgba(60,20,0,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.fillStyle = "#f6efe0"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(24 + i * 36, 460, 7, 0, 7); g.fill(); }
});

const tree = (b: Batch, x: number, z: number, s: number, k: number) => {
  const trunk = lam("treeTrunk", () => ({ color: "#6a4228" }));
  const crowns = [lam("crownA", () => ({ color: "#2f8a3a" })), lam("crownB", () => ({ color: "#3fa046" })), lam("crownC", () => ({ color: "#278032" }))];
  cylN(b, trunk, x, 0, z, 0.22 * s, 2.4 * s, 9, 0.16 * s);
  addSolid([x - 0.25 * s, 0, z - 0.25 * s], [x + 0.25 * s, 2.4 * s, z + 0.25 * s], "cyl");
  ([[0, 3.2, 0, 1.35], [-0.8, 2.75, 0.3, 0.95], [0.85, 2.85, -0.2, 1.0], [0.1, 3.9, -0.2, 0.85]] as const).forEach(([dx, dy, dz, r], i) =>
    b.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + dx * s, dy * s, z + dz * s), crowns[(i + k) % 3]));
};
/** a calf (origin under its belly, facing +x): a small cow with no horns, big ears, a bell on a red string */
export const calfMesh = (col: string) => {
  const g = new THREE.Group(), body = lam("calf" + col, () => ({ color: col })), dark = lam("calfDark", () => ({ color: "#6a4228" }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.22, 0.5, 6, 12).rotateZ(Math.PI / 2), body, 0, 0.55, 0);
  add(new THREE.BoxGeometry(0.24, 0.22, 0.22), body, 0.5, 0.74, 0);
  add(new THREE.BoxGeometry(0.1, 0.1, 0.18), lam("calfNose", () => ({ color: "#e8a0a0" })), 0.64, 0.7, 0);
  for (const s of [-1, 1]) { const e = add(new THREE.BoxGeometry(0.06, 0.03, 0.14), body, 0.46, 0.84, 0.15 * s); e.rotation.x = 0.4 * s; add(new THREE.SphereGeometry(0.025, 6, 4), dark, 0.62, 0.8, 0.09 * s); }
  for (const [x, z] of [[-0.28, -0.12], [-0.28, 0.12], [0.28, -0.12], [0.28, 0.12]]) add(new THREE.CylinderGeometry(0.04, 0.035, 0.42, 6), body, x, 0.21, z);
  add(new THREE.SphereGeometry(0.13, 8, 6).scale(1.3, 1, 0.3), dark, -0.05, 0.62, 0.2);
  add(new THREE.SphereGeometry(0.04, 8, 6), lam("bellGold", () => ({ color: "#f2b830", emissive: "#3a2400" })), 0.42, 0.56, 0);
  return g;
};
const hut = (b: Batch, m: { mud: THREE.Material; thatch: THREE.Material; door: THREE.Material }, x: number, z: number, yaw: number) => {
  const T = new THREE.Matrix4().makeRotationY(yaw).premultiply(new THREE.Matrix4().makeTranslation(x, 0, z));
  b.add(new THREE.CylinderGeometry(1.3, 1.4, 1.8, 14).translate(0, 0.9, 0), m.mud, T);
  b.add(new THREE.ConeGeometry(1.9, 1.6, 14).translate(0, 2.55, 0), m.thatch, T);
  b.add(new THREE.PlaneGeometry(0.7, 1.3).translate(0, 0.65, 1.41), m.door, T);
  addSolid([x - 1.4, 0, z - 1.4], [x + 1.4, 3.3, z + 1.4], "cyl");
};

export type Parts = { update: (id: number, f: number, s: ShotDef, night: boolean) => void };

export const buildHome = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Parts => {
  setSight(rays);
  resetSolids();
  void kit;
  const b = new Batch();
  const M = {
    grass: lam("grass", () => ({ map: rep(grassHD(), 8, 8) })),
    sand: lam("sand", () => ({ map: rep(sandTex(), 6, 3) })),
    dirt: lam("dirt", () => ({ map: rep(dirtTex(), 6, 6) })),
    rock: lam("rock", () => ({ map: rep(rockTex(), 3, 2) })),
    dark: lam("caveDark", () => ({ color: "#1a1418" })),
    leaf: lam("leafPlate", () => ({ color: "#3a9a3a" })),
    rice: lam("riceHeap", () => ({ color: "#fbf6e8" })),
    hutM: { mud: lam("mud", () => ({ map: rep(mudTex(), 2, 1) })), thatch: lam("thatch", () => ({ map: rep(thatchTex(), 3, 2) })), door: lam("hutDoor", () => ({ color: "#3a2418" })) },
  };
  // ================= river =================
  floor(b, M.grass, -40, 40, 1.5, 40, 0.0);
  floor(b, M.sand, -40, 40, RIV.z1, 1.5, 0.0);
  floor(b, M.grass, -40, 40, -40, RIV.z0, 0.0);
  b.add(new THREE.BoxGeometry(80, 0.6, RIV.z1 - RIV.z0).translate(0, -0.9, (RIV.z0 + RIV.z1) / 2), lam("riverBed", () => ({ color: "#1a4a6a" })));
  const water = rep(waterTex(), 4, 2);
  const wp = new THREE.Mesh(new THREE.PlaneGeometry(80, RIV.z1 - RIV.z0 + 0.4).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: water, emissive: new THREE.Color("#06283a") }));
  wp.position.set(0, WATER_Y, (RIV.z0 + RIV.z1) / 2); wp.receiveShadow = true; root.add(wp);
  TREES.forEach(([x, z, s], i) => tree(b, x, z, s * 0.62, i));
  // the lunch ring: leaf plates with rice in front of each boy, Krishna's in the middle
  [...AT.ring, AT.krishna].forEach((p, i) => { b.add(new THREE.CircleGeometry(0.22, 18).rotateX(-Math.PI / 2).translate(p[0] + 0.05, 0.03, p[2] + 0.45), M.leaf);
    b.add(new THREE.SphereGeometry(0.1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).translate(p[0] + 0.05, 0.035, p[2] + 0.45), M.rice); void i; });
  // ================= cave =================
  const cx = O.cave[0];
  floor(b, M.grass, cx - 30, cx + 30, -30, 30, 0.0);
  { // a rock dome open at the front (the cave mouth faces the lens), its inside visible, a sandy floor
    const hill = new THREE.SphereGeometry(5, 28, 14, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, 0, Math.PI / 2).scale(1.3, 0.8, 1); hill.translate(cx, 0, -5.6);
    b.add(hill, lam("rockIn", () => ({ map: rep(rockTex(), 3, 2), side: THREE.DoubleSide })));
    b.add(new THREE.CircleGeometry(5.6, 28).rotateX(-Math.PI / 2).translate(cx, 0.015, -5.6), lam("caveFloor", () => ({ color: "#7a6450" })));
    for (let i = 0; i < 7; i++) b.add(new THREE.DodecahedronGeometry(0.4 + (i % 3) * 0.2, 0).translate(cx - 4 + i * 1.3, 0.2, -0.6 - (i % 2) * 0.5), M.rock); }
  // ================= village =================
  const vx = O.village[0];
  floor(b, M.grass, vx - 40, vx + 40, -40, 40, 0.0);
  b.add(new THREE.CircleGeometry(9, 40).rotateX(-Math.PI / 2).translate(vx, 0.02, -1.0), M.dirt); addPlate(vx - 9, vx + 9, -10, 8, 0);
  HUTS.forEach(([x, z, yaw]) => hut(b, M.hutM, vx + x, z, yaw));
  [[-12, -6, 2.6], [12, -7, 2.8], [-11, 4, 2.4], [11.5, 4.5, 2.6], [-4, -12, 3.0], [5, -12.5, 3.0]].forEach(([x, z, s], i) => tree(b, vx + x, z, s * 0.62, i));
  b.build(root);

  // ---- calves: on the bank (story.ts calvesAt), asleep in the cave, home in the village ----
  const cols = ["#f6f0e2", "#e8c8a0", "#f0e0c8", "#d8b088", "#f6f0e2", "#e8d0b0"];
  const bankCalves = CALVES.map(([x, z, yaw], i) => { const c = calfMesh(cols[i % 6]); c.position.set(x, 0, z); c.rotation.y = yaw; root.add(c); return c; });
  const caveCalves = [[-2.2, -5.0, 0.4], [2.0, -5.2, 2.6], [0.2, -6.6, 1.2]].map(([x, z, yaw], i) => { const c = calfMesh(cols[i]); c.position.set(cx + x, 0.22, z); c.rotation.order = "YXZ"; c.rotation.set(1.35 * (i % 2 ? 1 : -1), yaw, 0); root.add(c); return c; });
  const villageCalves = [[-5.6, -1.6, 0.8], [5.8, -1.2, 2.2], [1.4, 2.6, -0.4], [-2.6, 2.8, 2.9]].map(([x, z, yaw], i) => { const c = calfMesh(cols[i + 1]); c.position.set(vx + x, 0, z); c.rotation.y = yaw; root.add(c); return c; });
  void caveCalves; void villageCalves;
  // ---- Brahma's lotus: two rings of pink petals and a gold centre ----
  const lotus = new THREE.Group(); root.add(lotus);
  { const pink = lam("lotusPink", () => ({ color: "#f07aa8", emissive: "#3a0a1a", side: THREE.DoubleSide })), light = lam("lotusLight", () => ({ color: "#ffc8dc", emissive: "#3a1a24", side: THREE.DoubleSide }));
    for (let r = 0; r < 2; r++) for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + r * 0.3, p = new THREE.Mesh(new THREE.SphereGeometry(0.34 - r * 0.08, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.55, 1.3, 0.25), r ? light : pink);
      p.position.set(Math.cos(a) * (0.55 - r * 0.22), 0.05 + r * 0.08, Math.sin(a) * (0.55 - r * 0.22)); p.rotation.set(0, -a + Math.PI / 2, 0); p.rotateX(0.5 - r * 0.2); p.castShadow = true; lotus.add(p); }
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.12, 16), lam("lotusGold", () => ({ color: "#f2c040", emissive: "#3a2a00" }))); c.position.y = 0.12; lotus.add(c); }
  const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 1.4), transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
  void glowMat;
  const tmp = V(0, 0, 0); void tmp;

  return {
    update: (id, f, s, night) => {
      void night;
      water.offset.set(((f / 30) * 0.03) % 1, 0);
      bankCalves.forEach((c, i) => { const k = calvesAt(id, f, i); c.visible = s.set === "river" && k > 0.02; c.scale.setScalar(Math.max(0.02, k * (1 + 0.15 * Math.sin(Math.PI * Math.min(1, k)))));
        c.rotation.z = 0.04 * Math.sin(f * 0.2 + i); c.children[1].rotation.z = 0.25 * Math.max(0, Math.sin(f * 0.07 + i * 1.3)); });
      const on = lotusOn(id, f), lp = s.set === "village" ? AT.vLotus : AT.lotus;
      lotus.visible = on; lotus.position.set(lp[0], lp[1] - 0.1 + 0.06 * Math.sin(f * 0.08), lp[2]); lotus.rotation.y = f * 0.01;
      void LOTUS; void SH;
    },
  };
};
