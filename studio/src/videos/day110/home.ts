// The set of Day 110 and its moving parts: a Rajput palace courtyard (pink sandstone paving with a white inlay star,
// colonnades of cusped arches with small domed kiosks on top, hanging lamps), a white marble shrine with a curved spire
// at the back (Krishna's image is a cast card on its altar), the Rana's seat under a striped canopy, a tulsi pot, and
// the moving props: the golden cup's glowing contents (green poison -> gold nectar) and the cane basket whose lid lifts.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, Ray, setSight } from "./build";
import { ctex, rep } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, resetSolids } from "./solids";
import { COURT, SHRINE, RANA_SEAT, TULSI } from "./layout";
import { ShotDef, SH, SNAKE, GARLAND, AT } from "./story";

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
  g.fillStyle = "#e0a084"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,230,210,0.12)" : "rgba(120,50,30,0.1)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2); }
  g.strokeStyle = "rgba(120,50,30,0.35)"; g.lineWidth = 3; for (let k = 0; k <= 512; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
});
const archTex = () => ctex("archWall", 512, 512, (g) => {
  g.fillStyle = "#e8a88a"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#4a2418";
  for (let x = 0; x < 512; x += 256) { g.beginPath(); g.moveTo(x + 40, 512); g.lineTo(x + 40, 230);
    for (let k = 0; k <= 6; k++) { const a = Math.PI + (k / 6) * Math.PI, cx = x + 128, rx = 88; g.lineTo(cx + Math.cos(a) * rx + (k % 2 ? 0 : 0), 230 + Math.sin(a) * 120 + (k % 2 ? 14 : 0)); }
    g.lineTo(x + 216, 512); g.closePath(); g.fill(); }
  g.strokeStyle = "#f6efe0"; g.lineWidth = 8; for (let x = 0; x < 512; x += 256) { g.beginPath(); g.arc(x + 128, 230, 104, Math.PI, 0); g.stroke(); }
  g.fillStyle = "#f6efe0"; g.fillRect(0, 20, 512, 14); g.fillStyle = "#c86a4a"; for (let x = 8; x < 512; x += 32) g.fillRect(x, 0, 16, 20);
});
const canopyTex = () => ctex("canopyStripe", 256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#c8262a" : "#f2b630"; g.fillRect(i * 32, 0, 32, 256); } });

export type Parts = { update: (id: number, f: number, s: ShotDef, night: boolean) => void };

export const buildHome = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Parts => {
  setSight(rays);
  resetSolids();
  void kit;
  const b = new Batch();
  const M = {
    pave: lam("pave", () => ({ map: rep(paveTex(), 8, 8) })),
    arch: lam("arches", () => ({ map: rep(archTex(), 4, 1) })),
    stone: lam("sandstone", () => ({ color: "#e8a88a" })),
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

  // ---- the basket (lid lifts on "snake"; the cobra rises; on "garland" it is a flower garland) ----
  const bk = new THREE.Group(); root.add(bk); bk.position.set(...AT.basket);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.34, 18, 1, true).translate(0, 0.17, 0), lam("caneSide", () => ({ color: "#c89a5a", side: THREE.DoubleSide }))); body.castShadow = true; bk.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.26, 18).rotateX(-Math.PI / 2).translate(0, 0.01, 0), M.cane); bk.add(bottom);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.4, 1), M.cane); lid.castShadow = true; bk.add(lid);
  const cobra = new THREE.Group(); bk.add(cobra);
  { const skin = lam("cobraSkin", () => ({ color: "#2a2a2a" })), hood = lam("cobraHood", () => ({ color: "#3a3a30", side: THREE.DoubleSide }));
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.6, 10).translate(0, 0.3, 0), skin); neck.castShadow = true; cobra.add(neck);
    const h = new THREE.Mesh(new THREE.CircleGeometry(0.18, 18).scale(1, 1.2, 1), hood); h.position.set(0, 0.6, 0.02); cobra.add(h);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8).scale(1, 0.7, 1.4), skin); head.position.set(0, 0.74, 0.07); cobra.add(head);
    const em = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 0.4) }); for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 4), em); e.position.set(0.035 * sd, 0.77, 0.15); e.layers.set(NOINK); cobra.add(e); } }
  const garland = new THREE.Group(); bk.add(garland);
  { const cols = ["#ff8a1a", "#ffd23a", "#ff5a8a", "#ffffff"]; for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, fl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), lam("flower" + (i % 4), () => ({ color: cols[i % 4], emissive: "#2a1000" })));
    fl.position.set(Math.cos(a) * 0.26, 0.45 + Math.sin(a) * 0.34, 0.05); fl.castShadow = true; garland.add(fl); } }

  return {
    update: (id, f, s, night) => {
      void s;
      for (const m of lampMats) m.color.setRGB(3.4, 2.2, 0.9).multiplyScalar(night ? 1.4 : 0.8);
      const on = id === SH.basket || id === SH.see || id === SH.end;
      bk.visible = on || id === SH.nectar;
      const open = id === SH.basket ? Math.min(1, Math.max(0, (f - SNAKE + 2) / 6)) : on ? 1 : 0;
      lid.position.set(0.35 * open, 0.34 + 0.25 * Math.sin(Math.PI * Math.min(1, open)), 0.1 * open); lid.rotation.z = -0.9 * open;
      const flowers = (id === SH.basket && f >= GARLAND) || id === SH.see || id === SH.end;
      const rise = id === SH.basket ? Math.min(1, Math.max(0, (f - SNAKE - 2) / 10)) : 0;
      cobra.visible = id === SH.basket && !flowers && rise > 0; cobra.scale.set(1, Math.max(0.01, rise), 1); cobra.rotation.z = 0.15 * Math.sin(f * 0.25);
      garland.visible = flowers; garland.scale.setScalar(id === SH.basket ? Math.min(1, 0.3 + (f - GARLAND) / 8) : 1);
    },
  };
};
