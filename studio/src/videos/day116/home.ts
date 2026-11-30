// The set of Day 110 and its moving parts: a Rajput palace courtyard (pink sandstone paving with a white inlay star,
// colonnades of cusped arches with small domed kiosks on top, hanging lamps), a white marble shrine with a curved spire
// at the back (Krishna's image is a cast card on its altar), the Rana's seat under a striped canopy, a tulsi pot, and
// the moving props: the golden cup's glowing contents (green poison -> gold nectar) and the cane basket whose lid lifts.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, Ray, setSight } from "./build";
import { ctex, rep, grassHD } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, resetSolids } from "./solids";
import { COURT, SHRINE, RANA_SEAT, TULSI, JEWEL_AT, O, FOREST_TREES, CAVE_AT, HORSE_AT, LION_AT } from "./layout";
import type { V3 } from "./layout";
import { ShotDef, SH, AT, jewelOn, goldAt, breathAt, printsAt, rideAt } from "./story";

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
const paveTex = () => ctex("sandstonePave", 512, 512, (g, r) => {
  g.fillStyle = "#ece6da"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,230,210,0.12)" : "rgba(120,50,30,0.1)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2); }
  g.strokeStyle = "rgba(120,50,30,0.35)"; g.lineWidth = 3; for (let k = 0; k <= 512; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
});
const archTex = () => ctex("archWall", 512, 512, (g) => {
  g.fillStyle = "#f2ece0"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#2a3a5a";
  for (let x = 0; x < 512; x += 256) { g.beginPath(); g.moveTo(x + 40, 512); g.lineTo(x + 40, 230);
    for (let k = 0; k <= 6; k++) { const a = Math.PI + (k / 6) * Math.PI, cx = x + 128, rx = 88; g.lineTo(cx + Math.cos(a) * rx + (k % 2 ? 0 : 0), 230 + Math.sin(a) * 120 + (k % 2 ? 14 : 0)); }
    g.lineTo(x + 216, 512); g.closePath(); g.fill(); }
  g.strokeStyle = "#f6efe0"; g.lineWidth = 8; for (let x = 0; x < 512; x += 256) { g.beginPath(); g.arc(x + 128, 230, 104, Math.PI, 0); g.stroke(); }
  g.fillStyle = "#f6efe0"; g.fillRect(0, 20, 512, 14); g.fillStyle = "#c86a4a"; for (let x = 8; x < 512; x += 32) g.fillRect(x, 0, 16, 20);
});
const canopyTex = () => ctex("canopyStripe", 256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#c8262a" : "#f2b630"; g.fillRect(i * 32, 0, 32, 256); } });

const tree = (b: Batch, x: number, z: number, s: number, k: number) => {
  const trunk = lam("treeTrunk", () => ({ color: "#6a4228" }));
  const crowns = [lam("crownA", () => ({ color: "#2f8a3a" })), lam("crownB", () => ({ color: "#3fa046" })), lam("crownC", () => ({ color: "#278032" }))];
  cylN(b, trunk, x, 0, z, 0.22 * s, 2.4 * s, 9, 0.16 * s);
  addSolid([x - 0.25 * s, 0, z - 0.25 * s], [x + 0.25 * s, 2.4 * s, z + 0.25 * s], "cyl");
  ([[0, 3.2, 0, 1.35], [-0.8, 2.75, 0.3, 0.95], [0.85, 2.85, -0.2, 1.0], [0.1, 3.9, -0.2, 0.85]] as const).forEach(([dx, dy, dz, r], i) =>
    b.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + dx * s, dy * s, z + dz * s), crowns[(i + k) % 3]));
};

export type Parts = { update: (id: number, f: number, s: ShotDef, night: boolean) => void };

export const buildHome = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Parts => {
  setSight(rays);
  resetSolids();
  void kit;
  const b = new Batch();
  const M = {
    pave: lam("pave", () => ({ map: rep(paveTex(), 8, 8) })),
    arch: lam("arches", () => ({ map: rep(archTex(), 4, 1) })),
    stone: lam("sandstone", () => ({ color: "#f2ece0" })),
    marble: lam("marbleWhite", () => ({ color: "#f6f2ea" })),
    gold: lam("gold", () => ({ color: "#f2b830", emissive: "#3a2400" })),
    canopy: lam("canopy", () => ({ map: canopyTex(), side: THREE.DoubleSide })),
    cushion: lam("cushion", () => ({ color: "#7a1a3a" })),
    clay: lam("clay", () => ({ color: "#b8603a" })),
    tulsi: lam("tulsiLeaf", () => ({ color: "#2f8a3a" })),
    cane: lam("cane", () => ({ color: "#c89a5a" })),
  };
  const lampMats: THREE.MeshBasicMaterial[] = [];
  floor(b, M.pave, COURT.x0 - 4, COURT.x1 + 4, COURT.z0, COURT.z1 + 8, 0.0);
  // white inlay star in the middle
  b.add(new THREE.CircleGeometry(1.6, 8).rotateX(-Math.PI / 2).translate(0, 0.012, -0.6), M.marble);
  // colonnades: back, left, right walls painted with cusped arches; a parapet with small domed kiosks on top
  box(b, M.arch, COURT.x0, 0, COURT.z0 - 0.4, COURT.x1, 4.0, COURT.z0, 2);
  box(b, M.arch, COURT.x0 - 0.4, 0, COURT.z0, COURT.x0, 4.0, COURT.z1, 2);
  box(b, M.arch, COURT.x1, 0, COURT.z0, COURT.x1 + 0.4, 4.0, COURT.z1, 2);
  for (const [x0, z0, x1, z1] of [[COURT.x0 - 0.5, COURT.z0 - 0.5, COURT.x1 + 0.5, COURT.z0 + 0.1], [COURT.x0 - 0.5, COURT.z0, COURT.x0 + 0.1, COURT.z1], [COURT.x1 - 0.1, COURT.z0, COURT.x1 + 0.5, COURT.z1]] as const)
    boxN(b, M.stone, x0, 4.0, z0, x1, 4.4, z1);
  for (const [x, z] of [[-7, COURT.z0 - 0.2], [7, COURT.z0 - 0.2], [COURT.x0 - 0.2, -2], [COURT.x1 + 0.2, -2], [COURT.x0 - 0.2, 5], [COURT.x1 + 0.2, 5]]) {
    for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) cylN(b, M.stone, x + dx, 4.4, z + dz, 0.07, 1.0, 8);
    boxN(b, M.stone, x - 0.7, 5.4, z - 0.7, x + 0.7, 5.55, z + 0.7);
    b.add(new THREE.SphereGeometry(0.62, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, 5.55, z), M.marble);
    cylN(b, M.gold, x, 6.15, z, 0.04, 0.3, 6, 0.01);
  }
  // the shrine: a marble plinth with steps, four pillars, the altar, a curved spire with a gold finial and a flag
  { const [x, , z] = SHRINE;
    box(b, M.marble, x - 1.8, 0, z - 2.4, x + 1.8, 0.45, z, 2); addPlate(x - 1.8, x + 1.8, z - 2.4, z, 0.45);
    for (let k = 0; k < 2; k++) box(b, M.marble, x - 1.0, 0, z + k * 0.3, x + 1.0, 0.3 - k * 0.15, z + (k + 1) * 0.3, 1);
    for (const [dx, dz] of [[-1.5, -0.2], [1.5, -0.2], [-1.5, -2.2], [1.5, -2.2]]) cylN(b, M.marble, x + dx, 0.45, z + dz, 0.13, 2.4, 12);
    box(b, M.marble, x - 0.7, 0.45, z - 1.2, x + 0.7, 0.75, z - 0.5, 1);
    boxN(b, M.marble, x - 1.8, 2.85, z - 2.4, x + 1.8, 3.15, z);
    // the curved spire (shikhara): a lathe profile, ribbed by its segments
    const prof: THREE.Vector2[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12; prof.push(new THREE.Vector2(1.5 * (1 - u) ** 1.25 + 0.05, u * 3.2)); }
    b.add(new THREE.LatheGeometry(prof, 12).translate(x, 3.15, z - 1.2), M.marble);
    b.add(new THREE.SphereGeometry(0.22, 10, 8).scale(1, 0.6, 1).translate(x, 6.38, z - 1.2), M.gold);
    cylN(b, M.gold, x, 6.45, z - 1.2, 0.03, 0.9, 6);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.35), new THREE.MeshLambertMaterial({ color: "#f07a1a", side: THREE.DoubleSide })); flag.position.set(x + 0.32, 7.15, z - 1.2); root.add(flag);
    // lamps on the plinth
    for (const dx of [-1.0, 1.0]) { cylN(b, M.gold, x + dx, 0.45, z - 0.3, 0.07, 0.4, 8, 0.03); const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.2, 0.9) }); lampMats.push(lm);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6).scale(1, 1.7, 1), lm); fl.position.set(x + dx, 0.92, z - 0.3); fl.layers.set(NOINK); root.add(fl); } }
  // the Rana's seat: a dais, a gold-edged cushion seat, a striped canopy on four poles
  { const [x, , z] = RANA_SEAT;
    box(b, M.stone, x - 1.2, 0, z - 1.0, x + 1.2, 0.3, z + 1.0, 1); addPlate(x - 1.2, x + 1.2, z - 1.0, z + 1.0, 0.3);
    box(b, M.cushion, x - 0.6, 0.3, z - 0.5, x + 0.6, 0.55, z + 0.3, 1); boxN(b, M.cushion, x - 0.6, 0.55, z - 0.5, x + 0.6, 1.2, z - 0.35);
    for (const [dx, dz] of [[-1.1, -0.9], [1.1, -0.9], [-1.1, 0.9], [1.1, 0.9]]) cylN(b, M.gold, x + dx, 0.3, z + dz, 0.04, 2.6, 6);
    b.add(new THREE.ConeGeometry(1.8, 0.7, 4, 1, true).rotateY(Math.PI / 4).translate(x, 3.25, z), M.canopy); }
  // the tulsi pot
  { const [x, , z] = TULSI; box(b, M.clay, x - 0.35, 0, z - 0.35, x + 0.35, 0.8, z + 0.35, 1);
    for (let k = 0; k < 7; k++) b.add(new THREE.IcosahedronGeometry(0.18, 0).translate(x + Math.cos(k) * 0.14, 0.95 + (k % 3) * 0.12, z + Math.sin(k) * 0.14), M.tulsi); }
  b.build(root);

  // ---- the Syamantaka: a faceted red-gold jewel, glowing; on its stand, on Satrajit's chest, or on Prasena ----
  const jewelMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.2, 0.5) });
  const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0).scale(1, 1.3, 0.7), jewelMat); jewel.layers.set(NOINK); root.add(jewel);
  const jewelCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0).scale(1, 1.3, 0.7), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.4, 1.6) })); jewelCore.layers.set(NOINK); root.add(jewelCore);
  // ---- gold: a heap of gold bars and coins beside the stand (grows on "gold") ----
  const goldHeap = new THREE.Group(); root.add(goldHeap);
  for (let i = 0; i < 40; i++) { const layer = Math.floor(Math.sqrt(i * 1.4)), a = i * 2.3, r = Math.max(0, 0.9 - layer * 0.16);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.14), M.gold); bar.position.set(SHRINE[0] + 1.6 + Math.cos(a) * r, 0.05 + layer * 0.09, SHRINE[2] + 1.6 + Math.sin(a) * r * 0.7); bar.rotation.y = a; bar.castShadow = true; goldHeap.add(bar); }

  // ================= forest =================
  const fx0 = O.forest[0];
  const fb = new Batch();
  const grass = lam("grassF", () => ({ map: rep(grassHD(), 8, 8) })), trail = lam("trail", () => ({ color: "#a8804a" }));
  floor(fb, grass, fx0 - 40, fx0 + 40, -40, 30, 0.0);
  fb.add(new THREE.PlaneGeometry(2.4, 30).rotateX(-Math.PI / 2).translate(fx0, 0.02, -2), trail);
  FOREST_TREES.forEach(([x, z, s2], i) => tree(fb, fx0 + x, z, s2 * 0.62, i));
  for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 16 + (i % 4) * 3; tree(fb, fx0 + Math.cos(a) * r, -Math.abs(Math.sin(a)) * r * 0.8 - 4, 1.8 + (i % 3) * 0.3, i); }
  // the cave: a rock hill with a black open mouth
  { const [cx, , cz] = [fx0 + CAVE_AT[0], 0, CAVE_AT[2]];
    fb.add(new THREE.SphereGeometry(6, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.4, 0.9, 1.0).translate(cx, 0, cz), lam("caveRock", () => ({ color: "#6a6058" })));
    for (let i = 0; i < 8; i++) fb.add(new THREE.DodecahedronGeometry(0.6 + (i % 3) * 0.3, 0).translate(cx - 6 + i * 1.7, 0.3, cz + 5.4 + (i % 2) * 0.6), lam("caveRock", () => ({ color: "#6a6058" }))); }
  fb.build(root);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32, 0, Math.PI).scale(1.1, 1.3, 1), new THREE.MeshBasicMaterial({ color: "#050306" }));
  mouth.position.set(fx0 + CAVE_AT[0], 0.0, CAVE_AT[2] + 5.98); root.add(mouth);
  // the breath: a cold mist pushing out of the mouth on each slow breath
  const mistMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.6, 0.7), transparent: true, opacity: 0, depthWrite: false });
  const mist = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 10).scale(1.6, 0.7, 1.2), mistMat); mist.position.set(fx0 + CAVE_AT[0], 0.9, CAVE_AT[2] + 6.6); mist.layers.set(NOINK); root.add(mist);
  // giant footprints: four-toed bear prints, much bigger than a man's, leading into the cave
  const printTex = ctex("bearPrint", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = "#3a2a1a"; g.beginPath(); g.ellipse(128, 160, 70, 80, 0, 0, 7); g.fill();
    for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(58 + k * 46, 60 - (k === 1 || k === 2 ? 14 : 0), 20, 26, 0, 0, 7); g.fill(); } });
  const prints = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: printTex, transparent: true, depthWrite: false }));
    m.position.set(fx0 + (i % 2 ? 0.45 : -0.45), 0.03, -0.6 - i * 0.72); m.rotation.y = (i % 2 ? -0.1 : 0.1); root.add(m); return m; });
  // the fallen horse (on its side), the dead lion
  const horseG = new THREE.Group(); root.add(horseG);
  { const body = lam("horseB", () => ({ color: "#8a5a3a" })), add = (geo: THREE.BufferGeometry, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, body); o.position.set(x, y, z); o.castShadow = true; horseG.add(o); return o; };
    add(new THREE.CapsuleGeometry(0.32, 1.0, 6, 12).rotateZ(Math.PI / 2), 0, 0.32, 0); add(new THREE.CapsuleGeometry(0.15, 0.6, 6, 10).rotateZ(-0.3), 0.85, 0.3, 0.1); add(new THREE.BoxGeometry(0.5, 0.24, 0.26), 1.3, 0.22, 0.2);
    for (const [x, z] of [[-0.45, 0.4], [-0.35, 0.6], [0.45, 0.45], [0.55, 0.65]]) { const l = add(new THREE.CylinderGeometry(0.06, 0.05, 0.9, 6), x, 0.12, z); l.rotation.x = Math.PI / 2; }
    horseG.position.set(fx0 + HORSE_AT[0], 0, HORSE_AT[2]); horseG.rotation.y = 0.5; }
  const lionG = new THREE.Group(); root.add(lionG);
  { const fur = lam("lionFur", () => ({ color: "#d8a04a" })), mane = lam("lionMane", () => ({ color: "#8a4a1a" }));
    const a1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.9, 6, 12).rotateZ(Math.PI / 2), fur); a1.position.y = 0.3; lionG.add(a1);
    const m1 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), mane); m1.position.set(0.75, 0.32, 0); lionG.add(m1);
    const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8).scale(1.2, 1, 1), fur); h1.position.set(0.98, 0.3, 0.05); lionG.add(h1);
    const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.8, 6).rotateZ(Math.PI / 2), fur); tl.position.set(-0.85, 0.12, 0.2); lionG.add(tl);
    lionG.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); lionG.position.set(fx0 + LION_AT[0], 0, LION_AT[2]); lionG.rotation.set(0, -0.6, 0.0); }
  // Prasena's horse for the ride (standing, legs that gallop) — a simple brown horse
  const rideH = new THREE.Group(); root.add(rideH);
  const rideLegs: THREE.Group[] = [];
  { const body = lam("horseB", () => ({ color: "#8a5a3a" })), add = (geo: THREE.BufferGeometry, x: number, y: number, z: number, p: THREE.Object3D = rideH) => { const o = new THREE.Mesh(geo, body); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
    add(new THREE.CapsuleGeometry(0.32, 1.0, 6, 12).rotateZ(Math.PI / 2), 0, 1.25, 0); const n = add(new THREE.CapsuleGeometry(0.17, 0.6, 6, 10), 0.62, 1.68, 0); n.rotation.z = -0.7;
    add(new THREE.BoxGeometry(0.5, 0.24, 0.26), 0.98, 1.95, 0).rotation.z = -0.5;
    for (const [x, z] of [[-0.45, -0.16], [-0.45, 0.16], [0.45, -0.16], [0.45, 0.16]]) { const l = new THREE.Group(); l.position.set(x, 1.05, z); rideH.add(l); add(new THREE.CylinderGeometry(0.07, 0.05, 1.05, 6), 0, -0.52, 0, l); rideLegs.push(l); } }

  return {
    update: (id, f, s, night) => {
      const t = f / 30;
      for (const m of lampMats) m.color.setRGB(3.4, 2.2, 0.9).multiplyScalar(night ? 1.4 : 0.8);
      // the jewel
      const on = jewelOn(id, f), pulse = 1 + 0.08 * Math.sin(t * 5);
      let jp: V3 | null = null;
      if (on === "stand") jp = [JEWEL_AT[0], JEWEL_AT[1] + 0.05 * Math.sin(t * 2), JEWEL_AT[2]];
      else if (on === "satrajit") jp = [AT.satrajit[0] + 0.02, 1.02, AT.satrajit[2] + 0.14];
      else if (on === "prasena") { const r = rideAt(f); jp = [r[0] + 0.05, 2.45, r[2] + 0.14]; }
      jewel.visible = jewelCore.visible = !!jp;
      if (jp) { const sc = on === "stand" ? 1 : 0.6; jewel.position.set(...jp); jewelCore.position.set(...jp); jewel.rotation.y = t * 1.5; jewelCore.rotation.y = -t * 2; jewel.scale.setScalar(pulse * sc); jewelCore.scale.setScalar(sc); }
      const g = goldAt(id, f); goldHeap.visible = g > 0.01; goldHeap.children.forEach((c, i) => { c.visible = i < Math.round(g * goldHeap.children.length); });
      // the forest
      const forest = s.set === "forest";
      horseG.visible = lionG.visible = forest && (id === SH.trail || id === SH.prints || id === SH.cave);
      const r = rideAt(f); rideH.visible = forest && id === SH.ride; rideH.position.set(r[0], 0.06 * Math.abs(Math.sin(t * 9)), r[2]); rideH.rotation.y = Math.atan2(-(AT.prasenaGo[2] - AT.prasenaRide[2]), AT.prasenaGo[0] - AT.prasenaRide[0]);
      rideLegs.forEach((l, j) => { l.rotation.z = 0.7 * Math.sin(t * 9 + (j % 2 ? Math.PI : 0) + (j > 1 ? 0.6 : 0)); });
      const pk = printsAt(id, f); prints.forEach((p, i) => { p.visible = forest && i < Math.round(pk * prints.length); });
      const b = breathAt(id, f); mistMat.opacity = 0.35 * b; mist.scale.set(1 + 0.6 * b, 1 + 0.3 * b, 1 + 0.8 * b); mist.visible = b > 0.02;
    },
  };
};
