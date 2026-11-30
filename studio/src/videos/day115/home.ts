// The sets of Day 115 and their moving parts:
// - forest: a clearing in the Vrindavan forest. Aghasura lies across it like a mountain ridge: a huge scaly body winding
//   away into the trees, the head facing the lens with the jaws gaping like a cave (upper jaw raised on a hinge, white
//   fangs), a long red tongue lying on the ground like a road, and two eyes that open (story.ts eyesOpen). On "burst"
//   the top of the head splits and flies up, and a pillar of gold light breaks out.
// - gullet: inside the snake: a dark red tunnel (scaled walls seen from inside, BackSide) that squeezes as the mouth
//   closes and bulges as Krishna grows; the light of the mouth at the far end shrinking to nothing.
import * as THREE from "three";
import { Batch, lam, Kit, Ray, setSight } from "./build";
import { ctex, rep, grassHD } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, resetSolids } from "./solids";
import { HEAD, MOUTH_W, MOUTH_H, ROAD, TREES, O } from "./layout";
import { ShotDef, eyesOpen, jawAt, burstAt, wallAt, AT } from "./story";

const cylN = (b: Batch, m: THREE.Material, x: number, y0: number, z: number, r: number, h: number, seg = 16, r2 = r) =>
  b.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y0 + h / 2, z), m);
const floor = (b: Batch, m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number) => {
  addPlate(x0, x1, z0, z1, y);
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), m);
};
const scaleTex = (base: string, dark: string) => ctex("agScales" + base, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < 512; x += 32) { g.fillStyle = (x + y) % 64 ? dark : base; g.beginPath(); g.arc(x + 16, y + 16, 15, 0, Math.PI); g.fill(); }
});
const tree = (b: Batch, x: number, z: number, s: number, k: number) => {
  const trunk = lam("treeTrunk", () => ({ color: "#6a4228" }));
  const crowns = [lam("crownA", () => ({ color: "#2f8a3a" })), lam("crownB", () => ({ color: "#3fa046" })), lam("crownC", () => ({ color: "#278032" }))];
  cylN(b, trunk, x, 0, z, 0.22 * s, 2.4 * s, 9, 0.16 * s);
  addSolid([x - 0.25 * s, 0, z - 0.25 * s], [x + 0.25 * s, 2.4 * s, z + 0.25 * s], "cyl");
  ([[0, 3.2, 0, 1.35], [-0.8, 2.75, 0.3, 0.95], [0.85, 2.85, -0.2, 1.0], [0.1, 3.9, -0.2, 0.85]] as const).forEach(([dx, dy, dz, r], i) =>
    b.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + dx * s, dy * s, z + dz * s), crowns[(i + k) % 3]));
};
/** a calf (origin under its belly, facing +x) */
export const calfMesh = (col: string) => {
  const g = new THREE.Group(), body = lam("calf" + col, () => ({ color: col })), dark = lam("calfDark", () => ({ color: "#6a4228" }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.22, 0.5, 6, 12).rotateZ(Math.PI / 2), body, 0, 0.55, 0);
  add(new THREE.BoxGeometry(0.24, 0.22, 0.22), body, 0.5, 0.74, 0);
  add(new THREE.BoxGeometry(0.1, 0.1, 0.18), lam("calfNose", () => ({ color: "#e8a0a0" })), 0.64, 0.7, 0);
  for (const [x, z] of [[-0.28, -0.12], [-0.28, 0.12], [0.28, -0.12], [0.28, 0.12]]) add(new THREE.CylinderGeometry(0.04, 0.035, 0.42, 6), body, x, 0.21, z);
  add(new THREE.SphereGeometry(0.13, 8, 6).scale(1.3, 1, 0.3), dark, -0.05, 0.62, 0.2);
  return g;
};

export type Parts = { update: (id: number, f: number, s: ShotDef, night: boolean) => void };

export const buildHome = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Parts => {
  setSight(rays);
  resetSolids();
  void kit;
  const b = new Batch();
  const M = { grass: lam("grass", () => ({ map: rep(grassHD(), 8, 8) })) };
  // ================= forest =================
  floor(b, M.grass, -50, 50, -50, 40, 0.0);
  TREES.forEach(([x, z, s], i) => tree(b, x, z, s * 0.62, i));
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 14 + (i % 5) * 3; tree(b, Math.cos(a) * r, -Math.abs(Math.sin(a)) * r * 0.7 - 8, 1.6 + (i % 3) * 0.3, i); }
  // the body: a fat scaly tube winding back from the head into the forest like a ridge
  const skin = lam("agSkin", () => ({ map: rep(scaleTex("#5a7a4a", "#46603a"), 6, 2) }));
  const path = new THREE.CatmullRomCurve3([new THREE.Vector3(HEAD[0], 2.0, HEAD[2] - 2.6), new THREE.Vector3(HEAD[0] + 5, 2.6, HEAD[2] - 8), new THREE.Vector3(HEAD[0] - 3, 2.8, HEAD[2] - 15),
    new THREE.Vector3(HEAD[0] - 12, 2.4, HEAD[2] - 12), new THREE.Vector3(HEAD[0] - 18, 2.2, HEAD[2] - 20), new THREE.Vector3(HEAD[0] - 10, 2.0, HEAD[2] - 30)]);
  b.add(new THREE.TubeGeometry(path, 80, 3.0, 20).translate(0, 0, 0), skin);
  b.build(root);
  // ---- the head: a skull dome (upper jaw on a hinge), a lower jaw, fangs, a dark mouth, the red tongue road, eyes ----
  const head = new THREE.Group(); head.position.set(HEAD[0], 0, HEAD[2]); root.add(head);
  const upper = new THREE.Group(); upper.position.set(0, 0.6, -2.4); head.add(upper); // the hinge at the back
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.0, 0.75, 1.25), skin); dome.position.set(0, 0, 2.0); dome.castShadow = true; upper.add(dome);
  const palate = new THREE.Mesh(new THREE.CircleGeometry(3.3, 28).scale(1, 1.22, 1).rotateX(Math.PI / 2), lam("agMouth", () => ({ color: "#5a1018", side: THREE.DoubleSide }))); palate.position.set(0, 0.02, 2.0); upper.add(palate);
  const fangM = lam("fang", () => ({ color: "#f6f2e6" }));
  for (const sx of [-1, 1]) { const fg = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.4, 8).rotateX(Math.PI), fangM); fg.position.set(sx * 1.6, -0.6, 4.4); fg.castShadow = true; upper.add(fg); }
  for (let k = 0; k < 8; k++) { const tth = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.4, 6).rotateX(Math.PI), fangM); const a = Math.PI * (0.15 + 0.7 * k / 7); tth.position.set(Math.cos(a) * 2.6, -0.18, 2.0 + Math.sin(a) * 2.9); upper.add(tth); }
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 0.2) }), lidM = lam("agLid", () => ({ color: "#4a6a3a" }));
  const eyes = [-1, 1].map((sx) => { const e = new THREE.Group(); e.position.set(sx * 1.9, 2.1, 3.0); upper.add(e);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), eyeMat); ball.layers.set(NOINK); e.add(ball);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.1), lam("pupil", () => ({ color: "#0a0a0a" }))); pupil.position.z = 0.46; e.add(pupil);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 12), lidM); e.add(lid); return { e, lid }; });
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.6, 28, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 1.2), skin); lower.rotation.y = Math.PI; lower.position.set(0, 0.3, 0.2); head.add(lower);
  const throat = new THREE.Mesh(new THREE.CircleGeometry(MOUTH_W * 0.42, 24).scale(1, MOUTH_H / MOUTH_W, 1), new THREE.MeshBasicMaterial({ color: "#120408" })); throat.position.set(0, MOUTH_H * 0.42, -1.6); head.add(throat);
  const tongue = new THREE.Mesh(new THREE.PlaneGeometry(ROAD.w, ROAD.z1 - ROAD.z0, 1, 12).rotateX(-Math.PI / 2), lam("tongue", () => ({ color: "#c8262a", emissive: "#2a0204" })));
  tongue.position.set(HEAD[0], 0.04, (ROAD.z0 + ROAD.z1) / 2); tongue.receiveShadow = true; root.add(tongue);
  { const fork = new THREE.Mesh(new THREE.CircleGeometry(1.1, 3).rotateX(-Math.PI / 2).rotateY(Math.PI), lam("tongue", () => ({ color: "#c8262a", emissive: "#2a0204" }))); fork.position.set(HEAD[0], 0.045, ROAD.z1 + 0.6); root.add(fork); }
  addSolid([HEAD[0] - 3.5, 0, HEAD[2] - 3], [HEAD[0] - 2.6, 4, HEAD[2] + 3], "box"); addSolid([HEAD[0] + 2.6, 0, HEAD[2] - 3], [HEAD[0] + 3.5, 4, HEAD[2] + 3], "box");
  // the burst: a pillar of gold light out of the top of the head
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.4, 40, 24, 1, true).translate(0, 20, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 0.6), transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  beam.position.set(HEAD[0], 3.0, HEAD[2]); beam.layers.set(NOINK); root.add(beam);
  // calves on the road (they walk in), and outside after
  const cols = ["#f6f0e2", "#e8c8a0", "#f0e0c8"];
  const calves = [[-1.6, -0.6], [1.6, -1.2], [0.4, 0.6]].map(([x, z], i) => { const c = calfMesh(cols[i]); c.position.set(x, 0, z); c.rotation.y = Math.PI / 2; root.add(c); return { c, x, z }; });

  // ================= gullet =================
  const gx = O.gullet[0];
  const tun = new THREE.CatmullRomCurve3([new THREE.Vector3(gx, 1.6, 4), new THREE.Vector3(gx, 1.6, -2), new THREE.Vector3(gx + 0.6, 1.5, -8), new THREE.Vector3(gx - 0.4, 1.4, -14)]);
  const wallMat = new THREE.MeshLambertMaterial({ map: rep(scaleTex("#6a1a20", "#4a0e14"), 8, 3), side: THREE.BackSide, emissive: new THREE.Color("#3a0608") });
  const wall = new THREE.Mesh(new THREE.TubeGeometry(tun, 60, 3.2, 24), wallMat); root.add(wall);
  const gfloor = new THREE.Mesh(new THREE.PlaneGeometry(6, 20).rotateX(-Math.PI / 2), lam("gulletFloor", () => ({ color: "#7a1e24" }))); gfloor.position.set(gx, 0.0, -4); root.add(gfloor); addPlate(gx - 3, gx + 3, -14, 6, 0);
  const mouthLight = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 1.4) })); mouthLight.position.set(gx, 1.6, 5.5); mouthLight.rotation.y = Math.PI; mouthLight.layers.set(NOINK); root.add(mouthLight);
  const inCalves = [[-1.2, -3.2], [1.2, -3.6]].map(([x, z], i) => { const c = calfMesh(cols[i]); c.position.set(gx + x, 0, z); c.rotation.y = 0.4; root.add(c); return c; });

  return {
    update: (id, f, s, night) => {
      void night;
      const t = f / 30, op = eyesOpen(id, f), bu = burstAt(id, f);
      head.visible = tongue.visible = s.set === "forest";
      upper.rotation.x = -0.35 * (1 - bu) - 1.2 * bu; upper.position.y = 0.6 + 4 * bu;
      eyes.forEach(({ lid }) => { lid.scale.setScalar(op ? 0.01 : 1); });
      throat.visible = bu < 0.3;
      beam.visible = bu > 0.02 && s.set === "forest"; beam.scale.set(0.6 + 0.4 * bu, bu, 0.6 + 0.4 * bu);
      calves.forEach(({ c, x, z }, i) => { c.visible = s.set === "forest"; const walking = id === 1 || id === 3; // hook, reveal: they walk up the tongue
        c.position.set(x, 0, walking ? z - 0.05 * (f % 400) * (0.8 + 0.1 * i) : z); c.rotation.y = walking ? -Math.PI / 2 : Math.PI / 2; });
      wall.visible = gfloor.visible = mouthLight.visible = s.set === "gullet";
      inCalves.forEach((c) => { c.visible = s.set === "gullet"; });
      const w = wallAt(id, f) * (1 + 0.03 * Math.sin(t * 3)); wall.scale.set(w, w, 1); wall.position.set(gx * (1 - w), 1.6 * (1 - w), 0);
      mouthLight.scale.setScalar(Math.max(0.01, jawAt(id, f)));
      void AT;
    },
  };
};
