// The set of Day 107 and its moving parts: the Yamuna at Vrindavan (a poisoned black-violet river that turns clean blue),
// the near bank (grass, sand, reeds), the kadamba tree leaning out over the water with its round orange flowers, fallen
// cows that stand up again at the end, trees along both banks, and Kaliya: a coiled serpent body in the river with five
// cobra hoods on long necks (dark green, a yellow belly, a pale spectacle mark, glowing red eyes) that rise, sway and
// dip under the dancer's stamps (story.ts hoodAt), plus the coils that bind Krishna and burst.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, Ray, setSight } from "./build";
import { ctex, rep, grassHD } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, resetSolids } from "./solids";
import { RIV, WATER_Y, KADAMBA, BRANCH, KALIYA, COWS, TREES } from "./layout";
import { ShotDef, SH, cleanAt, riseAt, hoodAt, coilAt, BOUND, cowsUp, awayAt } from "./story";

const cylN = (b: Batch, m: THREE.Material, x: number, y0: number, z: number, r: number, h: number, seg = 16, r2 = r) =>
  b.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y0 + h / 2, z), m);
const floor = (b: Batch, m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number) => {
  addPlate(x0, x1, z0, z1, y);
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), m);
};
void boxGeo;

const sandTex = () => ctex("bankSand", 512, 512, (g, r) => {
  g.fillStyle = "#d8b47a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,250,220,0.16)" : "rgba(110,70,30,0.14)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2); }
});
const waterTex = () => ctex("yamunaWater", 1024, 512, (g, r) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineCap = "round";
  for (let i = 0; i < 110; i++) { const x = r() * 1024, y = r() * 512, w = 20 + r() * 60; g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke(); }
});
const scaleTex = () => ctex("snakeScales", 512, 512, (g) => {
  g.fillStyle = "#1f5a4a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < 512; x += 32) { g.fillStyle = (x + y) % 64 ? "#2a7058" : "#184838"; g.beginPath(); g.arc(x + 16, y + 16, 15, 0, Math.PI); g.fill(); }
  g.fillStyle = "rgba(240,200,60,0.55)"; for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 18, 512); // yellow bands
});
const hoodTex = () => ctex("cobraHood", 512, 512, (g) => {
  g.fillStyle = "#e8c048"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#1a3a30"; g.lineWidth = 26; g.beginPath(); g.arc(200, 210, 56, 0, 7); g.stroke(); g.beginPath(); g.arc(312, 210, 56, 0, 7); g.stroke(); // the spectacle mark
  g.beginPath(); g.moveTo(256, 210); g.lineTo(256, 260); g.stroke();
  g.fillStyle = "rgba(20,60,50,0.5)"; for (let y = 320; y < 512; y += 36) g.fillRect(140, y, 232, 14);
});

/** a big round tree: a trunk and lumpy crowns */
const tree = (b: Batch, x: number, z: number, s: number, k: number) => {
  const trunk = lam("treeTrunk", () => ({ color: "#6a4228" }));
  const crowns = [lam("crownA", () => ({ color: "#2f8a3a" })), lam("crownB", () => ({ color: "#3fa046" })), lam("crownC", () => ({ color: "#278032" }))];
  cylN(b, trunk, x, 0, z, 0.22 * s, 2.4 * s, 9, 0.16 * s);
  addSolid([x - 0.25 * s, 0, z - 0.25 * s], [x + 0.25 * s, 2.4 * s, z + 0.25 * s], "cyl");
  ([[0, 3.2, 0, 1.35], [-0.8, 2.75, 0.3, 0.95], [0.85, 2.85, -0.2, 1.0], [0.1, 3.9, -0.2, 0.85]] as const).forEach(([dx, dy, dz, r], i) =>
    b.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + dx * s, dy * s, z + dz * s), crowns[(i + k) % 3]));
};
/** a cow (origin under its belly, facing +x): white-cream body with brown patches, horns, a hump */
export const cowMesh = (col = "#f3ead8") => {
  const g = new THREE.Group(), body = lam("cow" + col, () => ({ color: col })), dark = lam("cowDark", () => ({ color: "#5a3a2a" })), horn = lam("cowHorn", () => ({ color: "#e8d8b0" }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.34, 0.9, 6, 12).rotateZ(Math.PI / 2), body, 0, 0.82, 0);
  add(new THREE.SphereGeometry(0.2, 10, 8), body, 0.42, 1.12, 0); // the hump
  add(new THREE.BoxGeometry(0.34, 0.3, 0.3), body, 0.86, 1.02, 0); // head
  add(new THREE.BoxGeometry(0.16, 0.16, 0.26), lam("cowNose", () => ({ color: "#e8a0a0" })), 1.04, 0.94, 0);
  for (const s of [-1, 1]) { const h = add(new THREE.ConeGeometry(0.04, 0.22, 6), horn, 0.82, 1.24, 0.12 * s); h.rotation.x = -0.5 * s; add(new THREE.SphereGeometry(0.06, 6, 4), dark, 0.84, 1.1, 0.17 * s); }
  for (const [x, z] of [[-0.45, -0.18], [-0.45, 0.18], [0.45, -0.18], [0.45, 0.18]]) add(new THREE.CylinderGeometry(0.06, 0.05, 0.62, 6), body, x, 0.31, z);
  add(new THREE.SphereGeometry(0.2, 8, 6).scale(1.4, 1, 0.3), dark, -0.1, 0.92, 0.3); // a patch
  add(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 5), body, -0.78, 0.6, 0).rotation.z = 0.3; // the tail
  return g;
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
    reed: lam("reed", () => ({ color: "#6aa83a" })),
    bark: lam("kadambaBark", () => ({ color: "#5a3a22" })),
    kleaf: lam("kadambaLeaf", () => ({ color: "#2a7a36" })),
    kflower: lam("kadambaFlower", () => ({ color: "#f2a030", emissive: "#3a1800" })),
  };
  // ---- banks: grass far back, sand strip at the water, grass far bank ----
  floor(b, M.grass, -40, 40, 2.0, 40, 0.0);
  floor(b, M.sand, -40, 40, RIV.z1, 2.0, 0.0);
  floor(b, M.grass, -40, 40, -40, RIV.z0, 0.0);
  // the river bed (dark, below the surface) and the surface itself (its colour runs poison -> clean in update)
  b.add(new THREE.BoxGeometry(80, 0.6, RIV.z1 - RIV.z0).translate(0, -0.9, (RIV.z0 + RIV.z1) / 2), lam("riverBed", () => ({ color: "#122a3a" })));
  const water = rep(waterTex(), 4, 2);
  const wm = new THREE.MeshLambertMaterial({ map: water, color: new THREE.Color("#3a2050"), emissive: new THREE.Color("#140820") });
  const wp = new THREE.Mesh(new THREE.PlaneGeometry(80, RIV.z1 - RIV.z0 + 0.4).rotateX(-Math.PI / 2), wm); wp.position.set(0, WATER_Y, (RIV.z0 + RIV.z1) / 2); wp.receiveShadow = true; root.add(wp);
  // reeds along the near bank
  for (let k = 0; k < 50; k++) { const x = -30 + k * 1.2 + Math.sin(k * 7.1) * 0.4; if (Math.abs(x - 0.4) < 4.5) continue; for (let j = 0; j < 4; j++) cylN(b, M.reed, x + j * 0.08, -0.1, RIV.z1 + 0.15 + Math.sin(k + j) * 0.15, 0.015, 0.8 + 0.3 * Math.sin(k * 3 + j), 5, 0.006); }
  TREES.forEach(([x, z, s], i) => tree(b, x, z, s * 0.62, i));
  // ---- the kadamba tree: a leaning trunk from the bank, a long branch out over the water, round orange flowers ----
  { const p0 = V(KADAMBA[0], 0, KADAMBA[2]), p1 = V(KADAMBA[0] + 0.4, 2.6, KADAMBA[2] - 0.5), pTop = V(KADAMBA[0] - 0.5, 4.8, KADAMBA[2] - 0.8), p2 = V(BRANCH[0], BRANCH[1] - 0.05, BRANCH[2]), p3 = V(BRANCH[0] + 0.9, BRANCH[1] + 0.2, BRANCH[2] - 0.6);
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p1, pTop]), 10, 0.26, 10), M.bark);
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p1, p2, p3]), 12, 0.11, 8), M.bark);
    addSolid([KADAMBA[0] - 0.3, 0, KADAMBA[2] - 0.3], [KADAMBA[0] + 0.3, 2.6, KADAMBA[2] + 0.3], "cyl");
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 1.0 + (i % 3) * 0.35; b.add(new THREE.IcosahedronGeometry(1.0 + 0.2 * (i % 2), 1).translate(p1.x - 0.9 + Math.cos(a) * r * 0.8, 5.0 + (i % 3) * 0.4, p1.z + Math.sin(a) * r * 0.6), M.kleaf); }
    for (let i = 0; i < 26; i++) { const a = i * 1.7, r = 1.4 + (i % 4) * 0.25; b.add(new THREE.SphereGeometry(0.09, 8, 6).translate(p1.x - 0.9 + Math.cos(a) * r, 4.6 + (i % 5) * 0.32, p1.z + Math.sin(a) * r * 0.8 + 0.3), M.kflower); } }
  b.build(root);

  // ---- cows: lying on their sides (poisoned), standing at the end ----
  const cows = COWS.map(([x, z, yaw], i) => { const c = cowMesh(i % 2 ? "#e8dcc4" : "#f6f0e2"); c.position.set(x, 0, z); c.rotation.y = yaw; root.add(c); return c; });

  // ---- Kaliya ----
  const skin = lam("kaliyaSkin", () => ({ map: rep(scaleTex(), 2, 1), color: "#ffffff" })), belly = lam("kaliyaBelly", () => ({ color: "#e8c048" }));
  const hoodM = lam("kaliyaHood", () => ({ map: hoodTex(), side: THREE.DoubleSide })), headM = lam("kaliyaHead", () => ({ color: "#1f5a4a" }));
  const eyeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.5, 0.3) });
  const kal = new THREE.Group(); root.add(kal);
  // the body: three coils floating in the water round the hood base
  const coils: THREE.Mesh[] = [];
  for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(1.4 + k * 0.55, 0.26 - k * 0.03, 10, 40).rotateX(Math.PI / 2), skin); c.position.set(KALIYA[0] + 0.2 * k, WATER_Y + 0.02, KALIYA[2] - 0.3 * k); c.scale.y = 0.6; c.castShadow = true; kal.add(c); coils.push(c); }
  const necks: THREE.Mesh[] = [], hoods: THREE.Group[] = [];
  const neckGeo = new THREE.CylinderGeometry(0.15, 0.24, 1, 10, 1); neckGeo.translate(0, 0.5, 0);
  for (let i = 0; i < 5; i++) {
    const n = new THREE.Mesh(neckGeo, skin); n.castShadow = true; kal.add(n); necks.push(n);
    const h = new THREE.Group(); kal.add(h); hoods.push(h);
    const hood = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24).scale(1, 1.15, 1), hoodM); hood.position.set(0, -0.15, 0.0); hood.castShadow = true; h.add(hood);
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12).scale(1.02, 1.17, 0.18), skin); back.position.set(0, -0.15, -0.1); h.add(back);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8).scale(1, 0.7, 1.4), headM); head.position.set(0, 0.32, 0.16); head.castShadow = true; h.add(head);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), eyeM); e.position.set(0.09 * s, 0.38, 0.36); e.layers.set(NOINK); h.add(e); }
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.22), lam("tongue", () => ({ color: "#c8121a" }))); tongue.position.set(0, 0.28, 0.5); h.add(tongue);
  }
  // the coils that bind Krishna (stacked rings round him at the water)
  const bind: THREE.Mesh[] = [];
  for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 8, 28).rotateX(Math.PI / 2 + (k % 2 ? 0.25 : -0.25)), skin); r.position.set(BOUND[0], BOUND[1] + 0.7 + k * 0.32, BOUND[2]); r.castShadow = true; root.add(r); bind.push(r); }
  const up = V(0, 1, 0), tmp = V(0, 0, 0), base = V(0, 0, 0);

  return {
    update: (id, f, s, night) => {
      void night; void s;
      const k = cleanAt(f), poison = new THREE.Color("#3a2050"), clean = new THREE.Color("#2a8ad0");
      wm.color.copy(poison).lerp(clean, k); wm.emissive.set("#140820").lerp(new THREE.Color("#06283a"), k);
      water.offset.set((f / 30) * 0.03 % 1, 0);
      const r = riseAt(id, f), away = awayAt(id, f);
      kal.visible = r > 0.01 || coilAt(id, f) > 0;
      kal.position.x = -away;
      coils.forEach((c, i) => { c.position.y = WATER_Y + 0.02 - 0.3 * (1 - r) + 0.04 * Math.sin(f * 0.12 + i); });
      for (let i = 0; i < 5; i++) {
        const p = hoodAt(i, id, f);
        base.set(KALIYA[0] + (i - 2) * 0.35, WATER_Y - 0.3, KALIYA[2] - 0.4);
        tmp.set(p[0] + away, p[1] - 0.6, p[2]).sub(base); const L = Math.max(0.05, tmp.length());
        necks[i].position.copy(base); necks[i].quaternion.setFromUnitVectors(up, tmp.clone().normalize()); necks[i].scale.set(1, L, 1);
        hoods[i].position.set(p[0] + away, p[1] - 0.35, p[2]); hoods[i].rotation.set(0.15, (i - 2) * 0.18, (i - 2) * -0.12);
        hoods[i].visible = r > 0.05;
      }
      const c = coilAt(id, f);
      bind.forEach((m, i) => { m.visible = c > 0.01 && c < 3.5; const sc = c <= 1 ? 1.6 - 0.6 * c : 1 + (c - 1) * 1.2; m.scale.set(sc, 1, sc); m.rotation.y = f * 0.05 * (i % 2 ? 1 : -1); });
      const upNow = cowsUp(id, f);
      cows.forEach((cw, i) => { cw.rotation.order = "YXZ"; cw.rotation.x = upNow ? 0 : 1.4 * (i % 2 ? 1 : -1); cw.position.y = upNow ? 0 : 0.34; });
      void SH; void belly;
    },
  };
};
