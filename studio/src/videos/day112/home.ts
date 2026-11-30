// The sets of Day 112 and their moving parts:
// - gokul: Yashoda's courtyard: a dirt yard on grass, thatched mud huts, a big clay churning pot with its rope and
//   stick, a tulsi pot, trees.
// - cosmos: the universe inside His mouth: a starfield (the night sky dome), a glowing sun, a pale moon, five toon planets
//   (one ringed, one ocean-blue with white cloud bands, one rocky with mountain peaks) turning slowly, and a tiny island
//   of Gokul floating in space (a disc of grass with three tiny huts and a tree).
import * as THREE from "three";
import { Batch, lam, Kit, Ray, setSight } from "./build";
import { ctex, rep, grassHD } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, resetSolids } from "./solids";
import { HUTS, CHURN, TREES, O, PLANETS } from "./layout";
import { ShotDef, SPACE, AT, spinAt } from "./story";

const cylN = (b: Batch, m: THREE.Material, x: number, y0: number, z: number, r: number, h: number, seg = 16, r2 = r) =>
  b.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y0 + h / 2, z), m);
const floor = (b: Batch, m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number) => {
  addPlate(x0, x1, z0, z1, y);
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), m);
};
const dirtTex = () => ctex("villageDirt", 512, 512, (g, r) => {
  g.fillStyle = "#b08050"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,214,160,0.12)" : "rgba(60,30,10,0.16)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 3); }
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
const bandTex = (base: string, band: string) => ctex("bands" + base, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 26) { g.fillStyle = band; g.fillRect(0, y + r() * 8, 256, 6 + r() * 8); }
});
const tree = (b: Batch, x: number, z: number, s: number, k: number) => {
  const trunk = lam("treeTrunk", () => ({ color: "#6a4228" }));
  const crowns = [lam("crownA", () => ({ color: "#2f8a3a" })), lam("crownB", () => ({ color: "#3fa046" })), lam("crownC", () => ({ color: "#278032" }))];
  cylN(b, trunk, x, 0, z, 0.22 * s, 2.4 * s, 9, 0.16 * s);
  addSolid([x - 0.25 * s, 0, z - 0.25 * s], [x + 0.25 * s, 2.4 * s, z + 0.25 * s], "cyl");
  ([[0, 3.2, 0, 1.35], [-0.8, 2.75, 0.3, 0.95], [0.85, 2.85, -0.2, 1.0], [0.1, 3.9, -0.2, 0.85]] as const).forEach(([dx, dy, dz, r], i) =>
    b.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + dx * s, dy * s, z + dz * s), crowns[(i + k) % 3]));
};
const hut = (b: Batch, m: { mud: THREE.Material; thatch: THREE.Material; door: THREE.Material }, x: number, z: number, yaw: number, s = 1, solid = true) => {
  const T = new THREE.Matrix4().makeRotationY(yaw).premultiply(new THREE.Matrix4().makeTranslation(x, 0, z)).multiply(new THREE.Matrix4().makeScale(s, s, s));
  b.add(new THREE.CylinderGeometry(1.3, 1.4, 1.8, 14).translate(0, 0.9, 0), m.mud, T);
  b.add(new THREE.ConeGeometry(1.9, 1.6, 14).translate(0, 2.55, 0), m.thatch, T);
  b.add(new THREE.PlaneGeometry(0.7, 1.3).translate(0, 0.65, 1.41), m.door, T);
  if (solid) addSolid([x - 1.4 * s, 0, z - 1.4 * s], [x + 1.4 * s, 3.3 * s, z + 1.4 * s], "cyl");
};

export type Parts = { update: (id: number, f: number, s: ShotDef, night: boolean) => void };

export const buildHome = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Parts => {
  setSight(rays);
  resetSolids();
  void kit;
  const b = new Batch();
  const M = {
    grass: lam("grass", () => ({ map: rep(grassHD(), 8, 8) })), dirt: lam("dirt", () => ({ map: rep(dirtTex(), 6, 6) })),
    hutM: { mud: lam("mud", () => ({ map: rep(mudTex(), 2, 1) })), thatch: lam("thatch", () => ({ map: rep(thatchTex(), 3, 2) })), door: lam("hutDoor", () => ({ color: "#3a2418" })) },
    clay: lam("clay", () => ({ color: "#b8603a" })), wood: lam("wood", () => ({ color: "#7a4a2a" })), rope: lam("rope", () => ({ color: "#e8d0a0" })),
  };
  // ================= gokul =================
  floor(b, M.grass, -40, 40, -40, 40, 0.0);
  b.add(new THREE.CircleGeometry(9, 40).rotateX(-Math.PI / 2).translate(0, 0.02, -1.0), M.dirt); addPlate(-9, 9, -10, 8, 0);
  HUTS.forEach(([x, z, yaw]) => hut(b, M.hutM, x, z, yaw));
  TREES.forEach(([x, z, s], i) => tree(b, x, z, s * 0.62, i));
  { const [x, , z] = CHURN; // the churning pot: a big clay pot, a stick with a cross, the rope
    b.add(new THREE.SphereGeometry(0.42, 16, 12).scale(1, 0.85, 1).translate(x, 0.36, z), M.clay); addSolid([x - 0.42, 0, z - 0.42], [x + 0.42, 0.75, z + 0.42], "cyl");
    cylN(b, M.wood, x, 0.4, z, 0.03, 1.4, 6); cylN(b, M.rope, x, 1.25, z, 0.05, 0.12, 8); }
  { const x = 3.2, z = -2.8; b.add(new THREE.BoxGeometry(0.6, 0.7, 0.6).translate(x, 0.35, z), M.clay); // tulsi pot
    for (let k = 0; k < 7; k++) b.add(new THREE.IcosahedronGeometry(0.16, 0).translate(x + Math.cos(k) * 0.12, 0.85 + (k % 3) * 0.1, z + Math.sin(k) * 0.12), lam("tulsiLeaf", () => ({ color: "#2f8a3a" }))); }
  // ================= cosmos: the tiny Gokul =================
  const mx = AT.mini[0], my = AT.mini[1], mz = AT.mini[2];
  b.add(new THREE.CylinderGeometry(0.9, 0.35, 0.5, 20).translate(mx, my - 0.25, mz), lam("miniRock", () => ({ color: "#8a6a4a" })));
  b.add(new THREE.CircleGeometry(0.9, 24).rotateX(-Math.PI / 2).translate(mx, my + 0.005, mz), M.grass);
  for (const [dx, dz, yw] of [[-0.45, -0.3, 0.3], [0.1, -0.5, 0], [0.5, -0.2, -0.3]]) hut(b, M.hutM, mx + dx, mz + dz, yw, 0.12, false);
  tree(b, mx - 0.55, mz + 0.25, 0.14, 1);
  b.build(root);

  // ---- the cosmos: sun, moon, planets (meshes so they can turn) ----
  const space = new THREE.Group(); root.add(space);
  const sunMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.4, 0.9) });
  const sun = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 20), sunMat); sun.position.set(...SPACE.sun); sun.layers.set(NOINK); space.add(sun);
  const corona = new THREE.Mesh(new THREE.SphereGeometry(6.4, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.9, 0.2), transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  corona.position.copy(sun.position); corona.layers.set(NOINK); space.add(corona);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.8, 24, 16), lam("moon", () => ({ color: "#e8e4d8", emissive: "#3a3830" }))); moon.position.set(...SPACE.moon); space.add(moon);
  for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.2 + 0.1 * (k % 3), 12), lam("crater", () => ({ color: "#b8b4a8" }))); const a = k * 1.1, e = (k % 3 - 1) * 0.5;
    c.position.set(Math.cos(a) * 1.79 * Math.cos(e), Math.sin(e) * 1.79, Math.sin(a) * 1.79 * Math.cos(e)); c.lookAt(c.position.clone().multiplyScalar(2)); moon.add(c); }
  const planets = PLANETS.map((pl, i) => {
    const g = new THREE.Group(); g.position.set(...SPACE.planets[i]); space.add(g);
    const mat = pl.kind === "ocean" ? new THREE.MeshLambertMaterial({ map: bandTex("#2a7ad8", "#e8f4ff"), emissive: new THREE.Color("#2a7ad8").multiplyScalar(0.45) }) : pl.kind === "rock" ? new THREE.MeshLambertMaterial({ color: pl.col, emissive: new THREE.Color(pl.col).multiplyScalar(0.4) }) : new THREE.MeshLambertMaterial({ map: bandTex(pl.col, "#ffffff"), emissive: new THREE.Color(pl.col).multiplyScalar(0.45) });
    const body = new THREE.Mesh(pl.kind === "rock" ? new THREE.IcosahedronGeometry(pl.r, 2) : new THREE.SphereGeometry(pl.r, 32, 20), mat); g.add(body);
    if (pl.kind === "ocean") for (let k = 0; k < 4; k++) { const isl = new THREE.Mesh(new THREE.SphereGeometry(pl.r * 0.35, 12, 8).scale(1, 0.3, 1), lam("island", () => ({ color: "#3aa84a" }))); const a = k * 1.6; isl.position.set(Math.cos(a) * pl.r * 0.9, (k % 2 - 0.5) * pl.r * 0.6, Math.sin(a) * pl.r * 0.9); isl.lookAt(0, 0, 0); isl.rotateX(Math.PI / 2); body.add(isl); }
    if (pl.kind === "rock") for (let k = 0; k < 9; k++) { const pk = new THREE.Mesh(new THREE.ConeGeometry(pl.r * 0.22, pl.r * 0.5, 6), lam("peak", () => ({ color: "#a89888" }))); const a = k * 2.3, e = (k % 3 - 1) * 0.6; const n = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
      pk.position.copy(n.clone().multiplyScalar(pl.r)); pk.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); body.add(pk);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(pl.r * 0.09, pl.r * 0.18, 6), lam("snow", () => ({ color: "#ffffff" }))); cap.position.copy(n.clone().multiplyScalar(pl.r * 1.17)); cap.quaternion.copy(pk.quaternion); body.add(cap); }
    if (pl.ring) { const ring = new THREE.Mesh(new THREE.RingGeometry(pl.r * 1.4, pl.r * 2.1, 48), lam("ring", () => ({ color: "#f2d08a", side: THREE.DoubleSide, emissive: "#2a1a00" }))); ring.rotation.x = Math.PI / 2.4; g.add(ring); }
    return body;
  });

  return {
    update: (id, f, s, night) => {
      void night; void id;
      space.visible = s.set === "cosmos";
      const t = spinAt(f);
      planets.forEach((p, i) => { p.rotation.y = t * (0.15 + 0.05 * i); });
      moon.rotation.y = t * 0.05; corona.scale.setScalar(1 + 0.04 * Math.sin(t * 2));
      void O;
    },
  };
};
