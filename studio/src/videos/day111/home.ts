// The sets of Day 111 and their moving parts:
// - meadow: the edge of the Vrindavan forest, a field of tall dry munja grass (instanced blades that sway), trees, the
//   cows; the ring of fire round the boys (additive flame tongues that rise, flicker and die as Krishna drinks them),
//   a scorched ring on the ground once it has burned.
// - banyan: the Bhandira banyan: several trunks, hanging aerial roots, a huge lumpy canopy, a green lawn.
import * as THREE from "three";
import { Batch, lam, Kit, Ray, setSight } from "./build";
import { ctex, rep, grassHD } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, resetSolids } from "./solids";
import { GRASS, HUDDLE, RING_R, TREES, COWS, BANYAN, O } from "./layout";
import { ShotDef, SH, fireAt, drinking, AT } from "./story";

const cylN = (b: Batch, m: THREE.Material, x: number, y0: number, z: number, r: number, h: number, seg = 16, r2 = r) =>
  b.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y0 + h / 2, z), m);
const floor = (b: Batch, m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number) => {
  addPlate(x0, x1, z0, z1, y);
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), m);
};
const dryTex = () => ctex("dryGround", 512, 512, (g, r) => {
  g.fillStyle = "#c8a050"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,230,150,0.16)" : "rgba(100,70,20,0.16)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2); }
});
const tree = (b: Batch, x: number, z: number, s: number, k: number) => {
  const trunk = lam("treeTrunk", () => ({ color: "#6a4228" }));
  const crowns = [lam("crownA", () => ({ color: "#2f8a3a" })), lam("crownB", () => ({ color: "#3fa046" })), lam("crownC", () => ({ color: "#278032" }))];
  cylN(b, trunk, x, 0, z, 0.22 * s, 2.4 * s, 9, 0.16 * s);
  addSolid([x - 0.25 * s, 0, z - 0.25 * s], [x + 0.25 * s, 2.4 * s, z + 0.25 * s], "cyl");
  ([[0, 3.2, 0, 1.35], [-0.8, 2.75, 0.3, 0.95], [0.85, 2.85, -0.2, 1.0], [0.1, 3.9, -0.2, 0.85]] as const).forEach(([dx, dy, dz, r], i) =>
    b.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + dx * s, dy * s, z + dz * s), crowns[(i + k) % 3]));
};
/** a cow (origin under its belly, facing +x) */
const cowMesh = (col: string) => {
  const g = new THREE.Group(), body = lam("cow" + col, () => ({ color: col })), dark = lam("cowDark", () => ({ color: "#5a3a2a" })), horn = lam("cowHorn", () => ({ color: "#e8d8b0" }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.34, 0.9, 6, 12).rotateZ(Math.PI / 2), body, 0, 0.82, 0);
  add(new THREE.SphereGeometry(0.2, 10, 8), body, 0.42, 1.12, 0);
  add(new THREE.BoxGeometry(0.34, 0.3, 0.3), body, 0.86, 1.02, 0);
  add(new THREE.BoxGeometry(0.16, 0.16, 0.26), lam("cowNose", () => ({ color: "#e8a0a0" })), 1.04, 0.94, 0);
  for (const s of [-1, 1]) { const h = add(new THREE.ConeGeometry(0.04, 0.22, 6), horn, 0.82, 1.24, 0.12 * s); h.rotation.x = -0.5 * s; }
  for (const [x, z] of [[-0.45, -0.18], [-0.45, 0.18], [0.45, -0.18], [0.45, 0.18]]) add(new THREE.CylinderGeometry(0.06, 0.05, 0.62, 6), body, x, 0.31, z);
  add(new THREE.SphereGeometry(0.2, 8, 6).scale(1.4, 1, 0.3), dark, -0.1, 0.92, 0.3);
  return g;
};

export type Parts = { update: (id: number, f: number, s: ShotDef, night: boolean) => void };

export const buildHome = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Parts => {
  setSight(rays);
  resetSolids();
  void kit;
  const b = new Batch();
  const M = { grass: lam("grass", () => ({ map: rep(grassHD(), 8, 8) })), dry: lam("dry", () => ({ map: rep(dryTex(), 6, 6) })) };
  // ================= meadow =================
  floor(b, M.grass, -40, 40, -40, 40, 0.0);
  b.add(new THREE.PlaneGeometry(GRASS.x1 - GRASS.x0, GRASS.z1 - GRASS.z0).rotateX(-Math.PI / 2).translate((GRASS.x0 + GRASS.x1) / 2, 0.02, (GRASS.z0 + GRASS.z1) / 2), M.dry);
  TREES.forEach(([x, z, s], i) => tree(b, x, z, s * 0.62, i));
  // ================= banyan =================
  const bx = O.banyan[0];
  floor(b, M.grass, bx - 40, bx + 40, -40, 40, 0.0);
  { const bark = lam("banyanBark", () => ({ color: "#7a5a3a" })), root = lam("banyanRoot", () => ({ color: "#8a6a48" }));
    const leaf = [lam("bLeafA", () => ({ color: "#2a7a34" })), lam("bLeafB", () => ({ color: "#3a9040" })), lam("bLeafC", () => ({ color: "#226a2c" }))];
    const [tx, , tz] = [bx + BANYAN[0], 0, BANYAN[2]];
    for (const [dx, dz, r] of [[0, 0, 0.9], [-1.4, -0.6, 0.45], [1.5, -0.4, 0.5], [0.6, -1.4, 0.4]]) cylN(b, bark, tx + dx, 0, tz + dz, r, 4.6, 12, r * 0.8);
    addSolid([tx - 1.9, 0, tz - 1.8], [tx + 2.0, 4.6, tz + 0.9], "cyl");
    // big branches out, aerial roots hanging down from them
    for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + 0.3, L = 5 + (k % 3);
      b.add(new THREE.CylinderGeometry(0.18, 0.32, L, 8).rotateZ(Math.PI / 2 - 0.25).rotateY(-a).translate(tx + Math.cos(a) * L * 0.45, 4.6 + 0.4 * (k % 2), tz + Math.sin(a) * L * 0.45), bark);
      for (let j = 0; j < 5; j++) { const rr = 2.2 + j * 0.8; if (rr > L * 0.9) break; const x = tx + Math.cos(a) * rr + 0.2 * Math.sin(j * 3), z = tz + Math.sin(a) * rr;
        if (Math.hypot(x - (bx + AT.bKrishna[0] - bx), z - AT.bKrishna[2]) < 1.2 && false) continue;
        cylN(b, root, x, 0, z, 0.035, 4.7, 5, 0.025); } }
    for (let k = 0; k < 22; k++) { const a = k * 2.39996, r = 1.5 + (k % 6) * 1.1;
      b.add(new THREE.IcosahedronGeometry(1.6 + 0.4 * (k % 3), 1).translate(tx + Math.cos(a) * r, 6.2 + (k % 4) * 0.5, tz + Math.sin(a) * r * 0.8), leaf[k % 3]); } }
  b.build(root);

  // ---- tall dry grass: instanced blades (two crossed quads each) that sway ----
  const bladeGeo = new THREE.PlaneGeometry(0.07, 1.0, 1, 3).translate(0, 0.5, 0); { const pa = bladeGeo.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setX(i, pa.getX(i) * (1 - y * 0.9)); pa.setZ(i, 0.12 * y * y); } bladeGeo.computeVertexNormals(); }
  const bladeMat = new THREE.MeshLambertMaterial({ color: "#f2d070", side: THREE.DoubleSide, emissive: "#3a2a08" });
  const N = 5200, blades = new THREE.InstancedMesh(bladeGeo, bladeMat, N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
  const seeds: [number, number, number, number][] = [];
  let h = 12345; const rnd = () => { h = (h * 9301 + 49297) % 233280; return h / 233280; };
  for (let i = 0; i < N; i++) {
    let x = GRASS.x0 + rnd() * (GRASS.x1 - GRASS.x0), z = GRASS.z0 + rnd() * (GRASS.z1 - GRASS.z0);
    const dHud = Math.hypot(x - HUDDLE[0], z - HUDDLE[2]);
    if (dHud < RING_R - 1.2) { x += (x - HUDDLE[0]) * 0.8; z += (z - HUDDLE[2]) * 0.8; } // the clearing in the middle
    seeds.push([x, z, 0.7 + rnd() * 0.9, rnd() * 6.28]);
    blades.setColorAt(i, new THREE.Color().setHSL(0.11 + rnd() * 0.04, 0.65, 0.62 + rnd() * 0.15));
  }
  blades.castShadow = false; blades.receiveShadow = true; blades.layers.set(NOINK); root.add(blades);
  // ---- cows ----
  const cows = COWS.map(([x, z, yaw], i) => { const c = cowMesh(i % 2 ? "#e8dcc4" : "#f6f0e2"); c.position.set(x, 0, z); c.rotation.y = yaw; root.add(c); return c; });
  // ---- the fire ring: flame tongues (additive cones) round the huddle ----
  const flameMats = [new THREE.Color(1.1, 0.32, 0.05), new THREE.Color(1.15, 0.6, 0.1), new THREE.Color(0.95, 0.18, 0.04)].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthWrite: false }));
  const flames: { m: THREE.Mesh; a: number; r: number; ph: number }[] = [];
  for (let i = 0; i < 70; i++) { const a = (i / 70) * Math.PI * 2, r = RING_R + 0.5 * Math.sin(i * 2.7), m = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.6, 7, 1, true).translate(0, 0.8, 0), flameMats[i % 3]);
    m.position.set(HUDDLE[0] + Math.cos(a) * r, 0, HUDDLE[2] + Math.sin(a) * r); m.layers.set(NOINK); root.add(m); flames.push({ m, a, r, ph: i * 1.7 }); }
  const scorch = new THREE.Mesh(new THREE.RingGeometry(RING_R - 0.8, RING_R + 1.0, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#2a1a10", transparent: true, opacity: 0.0, depthWrite: false }));
  scorch.position.set(HUDDLE[0], 0.03, HUDDLE[2]); root.add(scorch);
  const mouth = new THREE.Vector3(AT.krishna[0], 1.15, AT.krishna[2]);

  return {
    update: (id, f, s, night) => {
      void night;
      const t = f / 30, wind = s.set === "meadow" ? 1 : 0;
      for (let i = 0; i < N; i++) {
        const [x, z, hh, ph] = seeds[i];
        e.set(0.12 * Math.sin(t * 1.6 + ph + x * 0.2) * wind, ph, 0.1 * Math.sin(t * 1.3 + ph * 1.3 + z * 0.2) * wind); q.setFromEuler(e);
        m4.compose(pos.set(x, 0, z), q, sc.set(1, hh, 1)); blades.setMatrixAt(i, m4);
      }
      blades.instanceMatrix.needsUpdate = true; blades.visible = s.set === "meadow";
      cows.forEach((c, i) => { c.visible = s.set === "meadow" && (id === SH.graze || id === SH.hook); c.rotation.z = 0.03 * Math.sin(f * 0.15 + i); });
      const k = fireAt(id, f), dr = drinking(id, f);
      flames.forEach((fl, i) => {
        const flick = 0.75 + 0.25 * Math.sin(t * 9 + fl.ph) + 0.15 * Math.sin(t * 17 + fl.ph * 2);
        fl.m.visible = s.set === "meadow" && k > 0.02 && Math.sin(fl.a) < 0.15; // only the far half: the lens stands on the near side
        // while drunk, each tongue leans and slides toward his mouth
        const pull = dr ? 0.18 + 0.12 * Math.sin(t * 6 + i) : 0;
        fl.m.position.set(HUDDLE[0] + Math.cos(fl.a) * fl.r * (1 - pull), 0, HUDDLE[2] + Math.sin(fl.a) * fl.r * (1 - pull));
        fl.m.scale.set(0.8 + 0.3 * flick, Math.max(0.01, k * (1.2 + 1.3 * flick)), 0.8 + 0.3 * flick);
        fl.m.lookAt(mouth.x, fl.m.position.y, mouth.z); fl.m.rotateX(dr ? 0.35 : 0.05 * Math.sin(t * 3 + fl.ph));
      });
      scorch.visible = s.set === "meadow"; (scorch.material as THREE.MeshLambertMaterial).opacity = id === SH.drink ? 0.75 * (1 - k) + 0.4 * k : id === SH.trapped || id === SH.wait || id === SH.hook ? 0.4 : 0;
    },
  };
};
