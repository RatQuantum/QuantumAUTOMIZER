// The set of Day 113 and its moving parts: the Kurukshetra field at the end of the war (dusty plain, wrecked chariots,
// spent arrows in the ground, torn banners, distant tents) and Arjuna's war chariot: a gilded deck on two big spoked
// wheels, a canopy on four posts, the flagstaff with the Hanuman banner, four white horses in harness. It drives in
// "drive" (wheels turn, horses gallop), then bursts into flame when Krishna steps off (story.ts fireAt / blastAt): flame
// tongues, a fireball shell, panels and a wheel flung out, the deck charring black.
import * as THREE from "three";
import { Batch, lam, Kit, Ray, setSight } from "./build";
import { ctex, rep } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, resetSolids } from "./solids";
import { CHARIOT, DECK_Y, WRECKS, BANNERS, BHISHMA_CH, WHEEL_AT } from "./layout";
import { ShotDef, SH, fireAt, blastAt, driveAt, flagOn, ghostWeapons, krishnaAt, wheelUp } from "./story";

const cylN = (b: Batch, m: THREE.Material, x: number, y0: number, z: number, r: number, h: number, seg = 16, r2 = r) =>
  b.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y0 + h / 2, z), m);
const floor = (b: Batch, m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number) => {
  addPlate(x0, x1, z0, z1, y);
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), m);
};
const dustTex = () => ctex("fieldDust", 512, 512, (g, r) => {
  g.fillStyle = "#b89060"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,230,180,0.14)" : "rgba(80,50,20,0.16)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 3); }
  for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(90,60,30,0.25)"; g.lineWidth = 6; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + 30, 340, y - 30, 512, y); g.stroke(); } // wheel ruts
});
const flagTexH = () => ctex("hanumanFlag", 256, 192, (g) => {
  g.fillStyle = "#f07a1a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 30); g.lineTo(220, 96); g.lineTo(256, 162); g.lineTo(0, 192); g.closePath(); g.fill();
  g.fillStyle = "#c8121a"; g.beginPath(); g.arc(96, 96, 46, 0, 7); g.fill(); g.fillStyle = "#f2c040"; g.beginPath(); g.arc(96, 86, 26, 0, 7); g.fill(); // a simple monkey-face emblem
  g.fillStyle = "#c8121a"; g.beginPath(); g.ellipse(96, 104, 16, 10, 0, 0, 7); g.fill();
});
/** a spoked chariot wheel (axis along z), radius r */
const wheel = (r: number, wood: THREE.Material, gold: THREE.Material) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 8, 32), wood));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 12).rotateX(Math.PI / 2), gold));
  for (let k = 0; k < 10; k++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, r * 2, 6), wood); s.rotation.z = (k * Math.PI) / 10; g.add(s); }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; });
  return g;
};
/** a white horse (origin under its belly, facing +x); legs as separate groups so they can gallop */
const horse = (col: string) => {
  const g = new THREE.Group(), body = lam("horse" + col, () => ({ color: col })), mane = lam("mane", () => ({ color: "#e8e0d0" })), gold = lam("harnessGold", () => ({ color: "#f2b830", emissive: "#3a2400" }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.32, 1.0, 6, 12).rotateZ(Math.PI / 2), body, 0, 1.25, 0);
  const neck = add(new THREE.CapsuleGeometry(0.17, 0.6, 6, 10), body, 0.62, 1.68, 0); neck.rotation.z = -0.7;
  add(new THREE.BoxGeometry(0.5, 0.24, 0.26), body, 0.98, 1.95, 0).rotation.z = -0.5;
  add(new THREE.BoxGeometry(0.5, 0.1, 0.06), mane, 0.55, 1.95, 0).rotation.z = -0.7;
  add(new THREE.BoxGeometry(0.06, 0.18, 0.62), gold, 0.3, 1.3, 0); // harness band
  const tail = add(new THREE.CylinderGeometry(0.06, 0.02, 0.7, 6), mane, -0.75, 1.15, 0); tail.rotation.z = 0.6;
  const legs: THREE.Group[] = [];
  for (const [x, z] of [[-0.45, -0.16], [-0.45, 0.16], [0.45, -0.16], [0.45, 0.16]]) { const l = new THREE.Group(); l.position.set(x, 1.05, z); g.add(l); add(new THREE.CylinderGeometry(0.07, 0.05, 1.05, 6), body, 0, -0.52, 0, l); legs.push(l); }
  return { g, legs };
};

export type Parts = { update: (id: number, f: number, s: ShotDef, night: boolean) => void };

export const buildHome = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Parts => {
  setSight(rays);
  resetSolids();
  void kit;
  const b = new Batch();
  const M = {
    dust: lam("dust", () => ({ map: rep(dustTex(), 8, 8) })), wood: lam("wood", () => ({ color: "#7a4a2a" })), dark: lam("charred", () => ({ color: "#2a1a14" })),
    cloth: (c: string) => lam("cloth" + c, () => ({ color: c, side: THREE.DoubleSide })), tent: lam("tent", () => ({ color: "#e8dcc0" })),
  };
  floor(b, M.dust, -60, 60, -60, 30, 0.0);
  // wrecks: a tilted broken chariot body and a fallen wheel each
  for (const [x, z, yaw] of WRECKS) {
    const T = new THREE.Matrix4().makeRotationY(yaw).premultiply(new THREE.Matrix4().makeTranslation(x, 0, z));
    b.add(new THREE.BoxGeometry(1.6, 0.4, 1.1).rotateZ(0.35).translate(0, 0.45, 0), M.wood, T);
    b.add(new THREE.TorusGeometry(0.7, 0.06, 6, 20).rotateX(Math.PI / 2).translate(1.2, 0.07, 0.6), M.wood, T);
    addSolid([x - 1, 0, z - 1], [x + 1, 0.9, z + 1], "prop");
  }
  // spent arrows in the ground
  let h = 777; const rnd = () => { h = (h * 9301 + 49297) % 233280; return h / 233280; };
  for (let i = 0; i < 160; i++) { const x = (rnd() - 0.5) * 36, z = -2 - rnd() * 24; if (Math.abs(x) < 3 && z > -4) continue;
    const a = new THREE.CylinderGeometry(0.012, 0.012, 0.9, 4).translate(0, 0.45, 0).rotateZ((rnd() - 0.5) * 0.8).rotateX((rnd() - 0.5) * 0.6).translate(x, 0, z); b.add(a, M.wood);
    b.add(new THREE.ConeGeometry(0.03, 0.08, 4).translate(0, 0.86, 0).translate(x, 0, z), lam("fletch", () => ({ color: "#e8e0d0" }))); }
  // banners on poles, distant tents
  for (const [x, z, c] of BANNERS) { cylN(b, M.wood, x, 0, z, 0.05, 4.2, 6); b.add(new THREE.PlaneGeometry(1.2, 0.8).translate(x + 0.6, 3.7, z), M.cloth(c)); }
  for (let k = 0; k < 9; k++) { const x = -26 + k * 6.5, z = -30 - (k % 2) * 4; b.add(new THREE.ConeGeometry(2.0, 2.6, 6).translate(x, 1.3, z), M.tent); }
  b.build(root);

  // ---- the chariot ----
  const gold = lam("chariotGold", () => ({ color: "#f2b830", emissive: "#3a2400" })), red = lam("chariotRed", () => ({ color: "#b8262a" }));
  const ch = new THREE.Group(); root.add(ch);
  const deck = new THREE.Group(); ch.add(deck);
  const addM = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D = deck) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  const parts: THREE.Mesh[] = [];
  parts.push(addM(new THREE.BoxGeometry(1.9, 0.16, 1.3), red, 0, DECK_Y - 0.08, 0));
  parts.push(addM(new THREE.BoxGeometry(1.9, 0.55, 0.06), gold, 0, DECK_Y + 0.27, 0.65));
  parts.push(addM(new THREE.BoxGeometry(1.9, 0.55, 0.06), gold, 0, DECK_Y + 0.27, -0.65));
  parts.push(addM(new THREE.BoxGeometry(0.06, 0.8, 1.3), gold, 0.95, DECK_Y + 0.4, 0));
  for (const [x, z] of [[-0.9, 0.6], [0.9, 0.6], [-0.9, -0.6], [0.9, -0.6]]) parts.push(addM(new THREE.CylinderGeometry(0.035, 0.035, 2.1, 6), gold, x, DECK_Y + 1.05, z));
  parts.push(addM(new THREE.ConeGeometry(1.35, 0.6, 4, 1, true).rotateY(Math.PI / 4), red, 0, DECK_Y + 2.35, 0));
  const pole = addM(new THREE.CylinderGeometry(0.04, 0.05, 3.4, 6), M.wood, -0.85, DECK_Y + 1.7, 0); parts.push(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), new THREE.MeshLambertMaterial({ map: flagTexH(), side: THREE.DoubleSide })); flag.position.set(-0.35, DECK_Y + 3.0, 0); deck.add(flag);
  const yoke = addM(new THREE.BoxGeometry(2.6, 0.08, 0.08), M.wood, 2.0, 1.2, 0); parts.push(yoke);
  const wheels = [0.65, -0.65].map((z) => { const w = wheel(0.85, M.wood, gold); w.position.set(-0.1, 0.85, z * 1.1); ch.add(w); return w; });
  const horses = [[-0.95, "#f6f2ea"], [-0.32, "#f0ece0"], [0.32, "#f6f2ea"], [0.95, "#ece6da"]].map(([z, c]) => { const hh = horse(c as string); hh.g.position.set(2.9, 0, z as number); ch.add(hh.g); return hh; });
  ch.position.set(CHARIOT[0], 0, CHARIOT[2]);
  addSolid([CHARIOT[0] - 1.1, 0, CHARIOT[2] - 0.9], [CHARIOT[0] + 1.1, DECK_Y + 0.6, CHARIOT[2] + 0.9], "prop");
  // ---- the fire: flame tongues on the chariot, a fireball shell, flung panels ----
  const flameMats = [new THREE.Color(1.15, 0.32, 0.05), new THREE.Color(1.2, 0.62, 0.1), new THREE.Color(1.0, 0.2, 0.04)].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92, depthWrite: false }));
  const flames: { m: THREE.Mesh; x: number; z: number; ph: number; s: number }[] = [];
  for (let i = 0; i < 26; i++) { const x = -0.9 + (i % 7) * 0.3, z = -0.55 + Math.floor(i / 7) * 0.37, m = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.4, 7, 1, true).translate(0, 0.7, 0), flameMats[i % 3]);
    m.layers.set(NOINK); ch.add(m); flames.push({ m, x, z, ph: i * 1.9, s: 0.8 + 0.5 * ((i * 7) % 5) / 5 }); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.7, 0.15), transparent: true, opacity: 0.8, depthWrite: false }));
  ball.layers.set(NOINK); ball.position.set(0, DECK_Y + 0.6, 0); ch.add(ball);
  const fly = parts.slice(1, 4).map((p, i) => ({ p, home: p.position.clone(), dir: new THREE.Vector3([0.4, -0.2, 1.0][i], 1.2, [1.0, -1.0, 0.2][i]).normalize() }));
  // ---- ghost weapons: glowing arrows and a spear stuck in the wreck (what really burned it) ----
  const ghostMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.3, 2.4), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
  const ghosts = new THREE.Group(); ch.add(ghosts);
  for (let i = 0; i < 9; i++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), ghostMat); a.position.set(-0.8 + i * 0.2, DECK_Y + 0.9, (i % 3 - 1) * 0.4); a.rotation.set(0.5 * (i % 2 ? 1 : -1), 0, 0.7 - 0.15 * i); a.layers.set(NOINK); ghosts.add(a); }
  const base = deck.position.clone();
  // Day 114: Bhishma's chariot across the field, facing Arjuna's (a copy of the chariot, turned round, a white banner)
  const bch = ch.clone(true); bch.position.set(BHISHMA_CH[0], 0, BHISHMA_CH[2]); bch.rotation.y = Math.PI; root.add(bch);
  bch.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.MeshBasicMaterial).map && m.geometry.type === "PlaneGeometry") m.material = new THREE.MeshLambertMaterial({ color: "#f6f2ea", side: THREE.DoubleSide }); });
  addSolid([BHISHMA_CH[0] - 1.1, 0, BHISHMA_CH[2] - 0.9], [BHISHMA_CH[0] + 1.1, DECK_Y + 0.6, BHISHMA_CH[2] + 0.9], "prop");
  // the broken chariot wheel Krishna lifts
  { const drop: THREE.Object3D[] = []; bch.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material === ghostMat || m.material === ball.material || flameMats.includes(m.material as THREE.MeshBasicMaterial))) drop.push(o); }); drop.forEach((o) => o.removeFromParent()); }
  const bigWheel = wheel(0.62, M.wood, gold); root.add(bigWheel);
  bch.children.forEach((c) => { if ((c as THREE.Mesh).isMesh && (c as THREE.Mesh).material === (ball.material as THREE.Material)) c.visible = false; });

  return {
    update: (id, f, s, night) => {
      void s; void night;
      const t = f / 30, x = driveAt(id, f), driving = id === SH.drive;
      ch.position.x = CHARIOT[0] + x;
      wheels.forEach((w) => { w.rotation.z = driving ? -t * 6.5 : 0; });
      horses.forEach((hh, i) => { const ph = t * (driving ? 9 : 1.2) + i * 0.8, amp = driving ? 0.7 : 0.05;
        hh.legs.forEach((l, j) => { l.rotation.z = amp * Math.sin(ph + (j % 2 ? Math.PI : 0) + (j > 1 ? 0.6 : 0)); });
        hh.g.position.y = driving ? 0.06 * Math.abs(Math.sin(ph)) : 0; hh.g.visible = fireAt(id, f) === 0 || id === SH.boom && f < 9999 ? true : true; });
      deck.position.copy(base); deck.position.y += driving ? 0.03 * Math.sin(t * 14) : 0;
      flag.visible = flagOn(id, f); flag.rotation.y = 0.2 * Math.sin(t * 3);
      const k = fireAt(id, f), bl = blastAt(id, f);
      // charring: the gold and red go black as it burns
      const char = Math.min(1, k * (id === SH.end || id === SH.see ? 1 : 0.6 + 0.4 * bl));
      (gold as THREE.MeshLambertMaterial).color.set("#f2b830").lerp(new THREE.Color("#2a1a14"), char); (red as THREE.MeshLambertMaterial).color.set("#b8262a").lerp(new THREE.Color("#2a1a14"), char);
      flames.forEach((fl) => { const flick = 0.75 + 0.25 * Math.sin(t * 9 + fl.ph) + 0.15 * Math.sin(t * 17 + fl.ph * 2);
        fl.m.visible = k > 0.02; fl.m.position.set(fl.x, DECK_Y, fl.z); fl.m.scale.set(0.8 + 0.3 * flick, Math.max(0.01, k * fl.s * (1.2 + flick)), 0.8 + 0.3 * flick); });
      ball.visible = bl > 0 && bl < 1; ball.scale.setScalar(0.5 + 3.2 * bl); (ball.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - bl);
      fly.forEach((p, i) => { if (bl > 0) { const u = bl; p.p.position.copy(p.home).addScaledVector(p.dir, 3.2 * u); p.p.position.y += -2.4 * u * u; p.p.rotation.set(u * 4 * (i + 1), u * 3, u * 5); }
        else { p.p.position.copy(p.home); p.p.rotation.set(0, 0, 0); } p.p.visible = !(k > 0 && bl >= 1 && i < 2); });
      ghosts.visible = ghostWeapons(id, f);
      if (wheelUp(id, f)) { const k = krishnaAt(id, f); bigWheel.position.set(k[0], 2.35 + 0.05 * Math.sin(t * 8), k[2] + 0.12); bigWheel.rotation.set(0, 0, t * 2); }
      else { bigWheel.position.set(WHEEL_AT[0], 0.07, WHEEL_AT[2]); bigWheel.rotation.set(Math.PI / 2, 0, 0.3); }
    },
  };
};
