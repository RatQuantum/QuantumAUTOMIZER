import {
  AddEquation, BufferAttribute, BufferGeometry, Camera, ClampToEdgeWrapping, CustomBlending, DataTexture, DoubleSide, GLSL3, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, NoBlending, NoColorSpace, OneFactor,
  OneMinusSrcAlphaFactor, RawShaderMaterial, RedFormat, RepeatWrapping, Scene, Texture, UnsignedByteType, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget, type IUniform,
} from 'three';
import { Clouds } from './clouds';
import { relief, type Relief } from './glass';
import places from './pictures/places.json';
import * as glsl from './shaders';
import { shots, type Card, type Kind, type Shot } from './shots';

const files = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' });
const place = places as Record<string, number[]>;
const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
type Uniforms = Record<string, IUniform>;
const u = <T>(value: T): IUniform<T> => ({ value });

// sky colours from the horizon up, and how far up each one reaches
const SKY: { stops: number[][]; at: number[] }[] = [
  { stops: [[1.1, 0.74, 0.44], [1, 0.56, 0.42], [0.86, 0.46, 0.52], [0.4, 0.38, 0.66], [0.12, 0.24, 0.54]], at: [0.12, 0.34, 0.64, 1] },
  { stops: [[1.15, 0.86, 0.66], [1, 0.76, 0.66], [0.72, 0.7, 0.9], [0.34, 0.52, 0.96], [0.1, 0.3, 0.84]], at: [0.2, 0.42, 0.66, 1] },
  { stops: [[0.1, 0.16, 0.36], [0.07, 0.13, 0.33], [0.045, 0.1, 0.28], [0.025, 0.06, 0.2], [0.012, 0.03, 0.12]], at: [0.2, 0.45, 0.7, 1] },
  { stops: [[1.15, 0.72, 0.36], [1, 0.52, 0.34], [0.86, 0.4, 0.44], [0.44, 0.32, 0.56], [0.13, 0.2, 0.46]], at: [0.1, 0.3, 0.6, 1] },
];
const GRADE = [[0.18, 1.08, 1.04, 0.24], [0.3, 1.12, 1.05, 0.22], [0.1, 1.08, 1.16, 0.34], [0.2, 1.06, 1, 0.26]]; // contrast, colour, brightness, corner shade
const BLOOM = [0.16, 0.12, 0.6, 0.16];
const GATE = 0.5; // share of a walk after which the next place shows in the gate
const LAST = shots.length - 1;

interface Built { shot: Shot; scene: Scene; mirror?: Scene; cards: Uniforms[]; clouds: Uniforms[]; portal?: Uniforms; textures: Texture[]; ready: boolean; loading?: Promise<void> }
export interface Title { el: HTMLElement; shot: number; show: number; relief?: Relief; pad: number; bevel: number; mesh?: Mesh; un?: Uniforms }

export class World {
  pos = 0; // how far the visitor has walked: 0 to 1 is the first place, 1 to 2 the second, and so on
  light = 0; // the night lanterns, 0 to 1
  titles: Title[] = [];
  onReady?: () => void;
  onSlow?: () => void;
  private r: WebGLRenderer; private cam = new Camera(); private kind: Kind = 'tall'; private built: Record<string, Built> = {}; private clouds: Clouds; private phone: boolean;
  private time = u(0); private noise: IUniform; private w = 1; private h = 1; private budget: number; private raf = 0; private last = 0; private slow = 0; private frames = 0; private spent = 0; private dead = false; private shown = false; private busy = 0;
  private look = new Vector2(); private aim = new Vector2(); private wind = new Vector2(); private gust = new Vector2(); private fall = 0; private rings = Array.from({ length: 6 }, () => new Vector4(0, 0, -99, 0)); private ring = 0; private sun = u(0.1); private side = u(0); private flies = u(0); private veil = 0;
  private targets: WebGLRenderTarget[] = [];
  private flat = new Scene(); private flatMesh: Mesh; private bright: RawShaderMaterial; private blur: RawShaderMaterial; private ray: RawShaderMaterial; private final: RawShaderMaterial; private fin: Uniforms; private glass = new Scene(); private near = new Scene(); private petals: Uniforms[] = [];
  private quad: BufferGeometry; private common: Uniforms = { uCam: u(new Vector3(0, 0, 1.6)), uView: u(new Vector3(1, 1, 0)) };

  constructor(private canvas: HTMLCanvasElement) {
    this.r = new WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    this.r.outputColorSpace = LinearSRGBColorSpace; this.r.autoClear = false; this.r.sortObjects = false;
    this.phone = Math.min(innerWidth, innerHeight) < 700; this.budget = this.phone ? 1.3e6 : 2.4e6; this.noise = u(this.makeNoise()); canvas.addEventListener('webglcontextlost', () => this.onSlow?.(), { once: true });
    this.quad = new BufferGeometry(); this.quad.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); this.quad.setIndex([0, 1, 2, 0, 2, 3]);
    const raw = (frag: string, un: Uniforms) => new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: glsl.screenVert, fragmentShader: frag, uniforms: un, depthTest: false, depthWrite: false, blending: NoBlending });
    this.bright = raw(glsl.brightFrag, { uMap: u(null), uPx: u(new Vector2()), uCut: u(0.76) }); this.blur = raw(glsl.blurFrag, { uMap: u(null), uPx: u(new Vector2()) }); this.ray = raw(glsl.rayFrag, { uMap: u(null), uSunAt: u(new Vector2()), uPx: u(new Vector2()), uFirst: u(1), uReach: u(0.6) });
    this.fin = { uMap: u(null), uGlow: u(null), uBeams: u(null), uBloom: u(0.3), uRays: u(0), uTime: this.time, uGrade: u(new Vector4()), uFlash: u(new Vector4(1, 0.9, 0.72, 0)) }; this.final = raw(glsl.finalFrag, this.fin);
    this.flatMesh = new Mesh(this.quad, this.final); this.flatMesh.frustumCulled = false; this.flat.add(this.flatMesh); this.clouds = new Clouds(this.r, this.cam, this.quad, this.phone);
    this.near.add(this.makePetals(0, 2.6)); this.resize();
  }

  // ---------- small helpers
  private makeNoise() {
    const N = 256, d = new Uint8Array(N * N), v = new Float32Array(N * N); let seed = 7, amp = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let f = 4; f <= 128; f *= 2) {
      const g = Float32Array.from({ length: f * f }, rnd), s = N / f;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / s, Y = y / s, i = X | 0, j = Y | 0; let a = X - i, b = Y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const i1 = (i + 1) % f, j1 = (j + 1) % f; v[y * N + x] += amp * ((g[j * f + i] * (1 - a) + g[j * f + i1] * a) * (1 - b) + (g[j1 * f + i] * (1 - a) + g[j1 * f + i1] * a) * b); }
      amp *= 0.55;
    }
    let lo = 9, hi = -9; for (const x of v) { lo = Math.min(lo, x); hi = Math.max(hi, x); } for (let i = 0; i < v.length; i++) d[i] = (255 * (v[i] - lo)) / (hi - lo);
    const t = new DataTexture(d, N, N, RedFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  private layer(vert: string, frag: string, un: Uniforms, geo: BufferGeometry) {
    const m = new Mesh(geo, new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: vert, fragmentShader: frag, uniforms: { ...this.common, ...un }, transparent: true, side: DoubleSide, depthTest: false, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor })); m.frustumCulled = false; return m;
  }
  private seeds(n: number, geo: InstancedBufferGeometry, ...names: string[]) { for (const name of names) geo.setAttribute(name, new InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, Math.random), 4)); geo.instanceCount = n; }
  private makePetals(from: number, to: number) {
    const n = innerWidth < innerHeight ? 460 : 820, geo = new InstancedBufferGeometry(); geo.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 0, -1, 0, 1, -1, 0, -1, 1, 0, 0, 1, 0, 1, 1, 0]), 3)); geo.setIndex([0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4]); this.seeds(n, geo, 'aSeed', 'aMore');
    const un: Uniforms = { uTime: this.time, uFall: u(0), uShow: u(1), uWind: u(new Vector2()), uBox: u(new Vector3(3, 5, 3)), uColor: u(new Vector3(1, 0.8, 0.86)), uRange: u(new Vector2(from, to)) }; this.petals.push(un); return this.layer(glsl.petalVert, glsl.petalFrag, un, geo);
  }

  // ---------- one place of the walk, built from back to front
  private lens(i: number) { const v = shots[i].view[this.kind], th = Math.tan((v.fov * Math.PI) / 360); return { th, tw: (th * v.w) / v.h, hor: v.hor }; }
  private build(i: number): Built {
    const key = i + this.kind; if (this.built[key]) return this.built[key];
    const shot = shots[i], { th, tw, hor } = this.lens(i), scene = new Scene(), b: Built = { shot, scene, cards: [], clouds: [], textures: [], ready: false }, noise = { uNoise: this.noise, uTime: this.time }; if (i === 0) b.mirror = new Scene();
    const plane = (y: number, x: number, z0: number, z1: number) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-x, y, z0, x, y, z0, x, y, z1, -x, y, z1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
    const both = (vert: string, frag: string, un: Uniforms, geo: BufferGeometry, mirror = true) => { scene.add(this.layer(vert, frag, un, geo)); if (mirror) b.mirror?.add(this.layer(vert, frag, { ...un, uFlip: u(-1) }, geo)); };
    const mist = (y: number, z0: number, z1: number, size: number, speed: number, color: number[], a: number) => scene.add(this.layer(glsl.cardVert, glsl.mistFrag, { ...noise, uFlip: u(1), uHold: u(1), uColor: u(new Vector3(...color)), uBand: u(new Vector4(z0, z1, size, speed)), uAlpha: u(a) }, plane(y, tw * y * 1.7, z0, z1)));
    const beams = (y: number, z0: number, z1: number, size: number, lean: number[], color: number[], a: number) => scene.add(this.layer(glsl.cardVert, glsl.beamFrag, { ...noise, uFlip: u(1), uHold: u(1), uColor: u(new Vector3(...color)), uBand: u(new Vector4(z0, z1, size, 0)), uLean: u(new Vector2(lean[0], lean[1]).normalize()), uAlpha: u(a) }, plane(y, tw * y * 1.5, z0, z1)));
    const cloud = (power: number) => { const un: Uniforms = { uOld: u(null), uNew: u(null), uBlend: u(new Vector4()), uPx: u(new Vector2()), uFlip: u(1), uShow: u(0), uPower: u(power) }; b.clouds.push(un); both(glsl.screenVert, glsl.cloudFrag, un, this.quad); };
    const portal = () => { const g = shot.gate!; b.portal = { uNext: u(null), uAlpha: u(0), uGate: u(new Vector4(-g.x, g.x, g.z0, g.z1)), uFlip: u(1), uHold: u(1) }; both(glsl.portalVert, glsl.portalFrag, b.portal, plane(g.y, g.x, g.z0, g.z1)); };
    const S = SKY[i]; both(glsl.screenVert, glsl.skyFrag, { ...noise, uTop: u(hor * 2 * th), uFlip: u(1), uSun: this.sun, uSide: this.side, uPlace: u(i), uStops: u(S.stops.map((c) => new Vector3(...c))), uAt: u(new Vector4(...S.at)) }, this.quad); if (i === 1 || i === 2) cloud(i === 2 ? 0.85 : 1);
    for (const c of shot.cards) {
      const q = place[`${shot.id}_${this.kind}_${c.name}`]; if (!q) continue;
      if (i === 0 && c.name === 'hills') cloud(1);
      if (i === 0 && c.name === 'shore') { scene.add(this.layer(glsl.screenVert, glsl.waterFrag, { ...noise, uMirror: u(null), uRings: u(this.rings) }, this.quad)); mist(150, 0, 15, 110, 0.004, [1, 0.72, 0.62], 0.42); }
      if (i === 0 && c.name === 'gate') { mist(46, 0, 2.6, 42, 0.006, [1, 0.74, 0.66], 0.4); portal(); }
      if (i === 1 && c.name === 'mid') mist(27, 5, 15, 34, 0.004, [1, 0.8, 0.66], 0.2);
      if (i === 1 && c.name === 'near') { beams(12.6, 0.6, 11.5, 9, [0.62, 0.78], [1, 0.72, 0.42], 0.2); portal(); }
      if (i === 2 && c.name === 'row2') mist(14, 0, 2, 18, 0.006, [0.16, 0.24, 0.5], 0.36);
      if (i === LAST && c.name === 'ledge') { cloud(1); mist(60, -14, 2.4, 60, 0.004, [1, 0.72, 0.5], 0.4); }
      const un = this.card(c, q, th, tw, hor), geo = this.shape(c, q, th, tw, hor); b.cards.push(un); both(glsl.cardVert, glsl.cardFrag, un, geo, c.name !== 'branch');
    }
    scene.add(this.makePetals(2.6, 99));
    if (i === 2) { const geo = new InstancedBufferGeometry(); geo.setAttribute('position', this.quad.getAttribute('position')); geo.setIndex([0, 1, 2, 0, 2, 3]); this.seeds(46, geo, 'aSeed'); scene.add(this.layer(glsl.flyVert, glsl.flyFrag, { uTime: this.time, uShow: this.flies }, geo)); }
    this.built[key] = b; return b;
  }
  private card(c: Card, q: number[], th: number, tw: number, hor: number): Uniforms {
    return { uNoise: this.noise, uTime: this.time, uMap: u(null), uDark: u(null), uRect: u(new Vector4(q[0], q[1], 1 / (q[2] - q[0]), 1 / (q[3] - q[1]))), uShot: u(new Vector3(0.5 / tw, 0.5 / th, hor)), uTint: u(new Vector3(1, 1, 1)), uSway: u(c.sway ?? 0), uLight: u(0), uWave: u(c.wave ?? 0), uNight: u(c.lit ? 1 : 0), uAlpha: u(1), uGround: u(c.ground ? 1 : 0), uSize: u(Math.max(c.d, 6) * 0.5), uHaze: u(new Vector4(0, 0, 0, 0)), uFlip: u(1), uHold: u(c.keep ?? 1), uSlide: u(0) };
  }
  private shape(c: Card, q: number[], th: number, tw: number, hor: number) {
    const g = new BufferGeometry(), p: number[] = [], f: number[] = [];
    if (c.ground) c.ground.forEach(([y, z], k) => { const x = tw * y * 1.9; p.push(-x, y, z, x, y, z); if (k) f.push(k * 2 - 2, k * 2 - 1, k * 2 + 1, k * 2 - 2, k * 2 + 1, k * 2); });
    else { const X = (v: number) => (v - 0.5) * 2 * tw * c.d, Z = (v: number) => 1.6 + (hor - v) * 2 * th * c.d; p.push(X(q[0]), c.d, Z(q[3]), X(q[2]), c.d, Z(q[3]), X(q[2]), c.d, Z(q[1]), X(q[0]), c.d, Z(q[1])); f.push(0, 1, 2, 0, 2, 3); }
    g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setIndex(f); return g;
  }
  private async picture(name: string): Promise<Texture | null> {
    const url = files[`./pictures/${name}.webp`]; if (!url) return null; let image: ImageBitmap | HTMLImageElement, own = true;
    try { image = await createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }); } catch { own = false; image = new Image(); image.src = url; await image.decode(); }
    const t = new Texture(image as HTMLImageElement); t.flipY = false; t.premultiplyAlpha = !own; t.generateMipmaps = false; t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.colorSpace = NoColorSpace; t.needsUpdate = true; return t;
  }
  load(i: number): Promise<void> {
    const kind = this.kind, b = this.build(i); if (b.loading) return b.loading; const list = shots[i].cards.filter((c) => place[`${shots[i].id}_${kind}_${c.name}`]);
    this.busy++; b.loading = Promise.all(list.map(async (c, k) => {
      const name = `${shots[i].id}_${kind}_${c.name}`, [t, d] = await Promise.all([this.picture(name), c.lit ? this.picture(`${name}_dark`) : null]);
      for (const [x, slot] of [[t, 'uMap'], [d, 'uDark']] as const) if (x && !this.dead) { this.r.initTexture(x); b.cards[k][slot].value = x; b.textures.push(x); await new Promise((ok) => setTimeout(ok, 0)); }
    })).then(() => { b.ready = true; }).finally(() => { this.busy--; });
    return b.loading;
  }
  private forget(i: number) {
    for (const kind of ['tall', 'wide'] as const) { const key = i + kind, b = this.built[key]; if (!b) continue; b.textures.forEach((t) => { (t.image as ImageBitmap)?.close?.(); t.dispose(); }); for (const s of [b.scene, b.mirror]) s?.traverse((o) => { const m = o as Mesh; if (m.isMesh) { (m.material as RawShaderMaterial).dispose(); if (m.geometry !== this.quad) m.geometry.dispose(); } }); delete this.built[key]; }
  }

  // ---------- size
  resize() {
    const box = this.canvas.getBoundingClientRect(), W = box.width || innerWidth, H = box.height || innerHeight, ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(this.budget / (W * H))), w = Math.round(W * ratio), h = Math.round(H * ratio), kind: Kind = W / H < 0.95 ? 'tall' : 'wide';
    if (w === this.w && h === this.h && kind === this.kind && this.targets.length) return; this.w = w; this.h = h; this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.targets.forEach((t) => t.dispose());
    // two full pictures, the mirror, the glow in three steps and the sun rays in two
    this.targets = [1, 1, 2, 4, 8, 8, 4, 4].map((k) => { const t = new WebGLRenderTarget(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k)), { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false }); t.texture.colorSpace = NoColorSpace; return t; });
    if (kind !== this.kind) { shots.forEach((_, i) => this.forget(i)); this.petals.length = 1; this.kind = kind; if (this.shown) shots.forEach((_, i) => void this.load(i)); }
    this.clouds.size(w * 0.62, h * 0.62); void this.cut();
  }
  // cut the titles out of glass at the size they have on the page
  async cut() {
    try { await document.fonts.ready; } catch { /* old browser */ }
    if (this.dead) return; const ratio = this.w / (this.canvas.getBoundingClientRect().width || innerWidth);
    for (const t of this.titles) {
      const css = getComputedStyle(t.el), size = parseFloat(css.fontSize) * ratio, box = t.el.getBoundingClientRect(); if (!box.width) continue; t.bevel = size * 0.092; t.pad = Math.ceil(size * 0.34);
      const w = Math.ceil(box.width * ratio) + t.pad * 2, h = Math.ceil(box.height * ratio) + t.pad * 2, font = `${css.fontStyle} ${css.fontWeight} ${size}px ${css.fontFamily}`, probe = document.createElement('canvas').getContext('2d')!; probe.font = font; const met = probe.measureText('H'), up = met.fontBoundingBoxAscent, down = met.fontBoundingBoxDescent;
      const lines = [...t.el.querySelectorAll<HTMLElement>('[data-line]')].map((l) => { const r = l.getBoundingClientRect(); return { text: css.textTransform === 'uppercase' ? (l.textContent ?? '').toUpperCase() : l.textContent ?? '', x: (r.left - box.left) * ratio + t.pad, y: (r.top - box.top) * ratio + t.pad + (r.height * ratio - up - down) / 2 + up }; });
      t.relief?.texture.dispose(); t.relief = relief(lines, font, css.letterSpacing === 'normal' ? '0px' : `${parseFloat(css.letterSpacing) * ratio}px`, w, h, t.bevel);
      if (!t.mesh) { const f = this.fin; t.un = { uShape: u(null), uMap: u(null), uGlow: u(null), uTexel: u(new Vector2()), uScreen: u(new Vector2()), uBevel: u(1), uBend: u(1), uShow: u(0), uBloom: f.uBloom, uTime: this.time, uLamp: u(new Vector3()), uLampColor: u(new Vector3()), uGrade: f.uGrade, uFlash: f.uFlash, uPlace: u(new Vector4()) }; t.mesh = this.layer(glsl.glassVert, glsl.glassFrag, t.un, this.quad); this.glass.add(t.mesh); }
      t.un!.uShape.value = t.relief.texture; (t.un!.uTexel.value as Vector2).set(1 / w, 1 / h);
    }
  }

  // ---------- drawing
  // choose the part of the picture that fits the screen, then walk
  private view(i: number, p: number) {
    const { th, tw, hor } = this.lens(i), A = this.w / this.h, room = 0.94; let hv = 2 * th * room, wv = hv * A; if (wv > 2 * tw * room) { wv = 2 * tw * room; hv = wv / A; }
    const cam = this.common.uCam.value as Vector3, v = this.common.uView.value as Vector3, far = shots[i].walk[this.kind], t = clamp(p), y = i === 2 ? far * t : far * (0.28 * t + 0.72 * t ** 4); let z = 1.6; if (i === 1) z += 0.253 * Math.max(0, y - 2.2); if (i === LAST) z += 0.42 * ease(0, 0.6, p);
    const side = [0.55, 0.2, 0.2, 0.14][i]; cam.set(this.look.x * side, y, z + this.look.y * side * 0.4); v.set(2 / wv, 2 / hv, (hor - 0.5) * hv); return { wv, hv };
  }
  private shoot(i: number, p: number, into: WebGLRenderTarget, next?: Texture, open = 0) {
    const b = this.build(i), { wv, hv } = this.view(i, p), T = this.time.value as number; b.cards.forEach((c) => (c.uLight.value = this.light)); b.shot.cards.forEach((c, k) => { if (c.slide && b.cards[k]) b.cards[k].uSlide.value = c.slide * ease(0.02, 0.3, p); }); b.clouds.forEach((c) => this.clouds.use(i, c, T)); this.flies.value = ease(0.5, 1, this.light) * 0.9;
    if (b.portal) { b.portal.uAlpha.value = open; b.portal.uNext.value = next ?? null; }
    for (const pt of this.petals) { (pt.uBox.value as Vector3).set(Math.max(1.9, (wv / 2) * 7), 4.6, Math.max(2, (hv / 2) * 7)); (pt.uColor.value as Vector3).set(...b.shot.petals); (pt.uWind.value as Vector2).copy(this.wind); pt.uFall.value = this.fall; }
    if (b.mirror) { const m = this.targets[2]; this.r.setRenderTarget(m); this.r.render(b.mirror, this.cam); b.scene.traverse((o) => { const un = ((o as Mesh).material as RawShaderMaterial | undefined)?.uniforms; if (un?.uMirror) un.uMirror.value = m.texture; }); }
    this.r.setRenderTarget(into); this.r.render(b.scene, this.cam);
  }
  private pass(mat: RawShaderMaterial, map: Texture, into: WebGLRenderTarget | null, x = 0, y = 0) { mat.uniforms.uMap.value = map; (mat.uniforms.uPx?.value as Vector2 | undefined)?.set(x, y); this.flatMesh.material = mat; this.r.setRenderTarget(into); this.r.render(this.flat, this.cam); }
  // where the visitor is; they wait in front of the gate as long as the next place is still loading
  private here(): [number, number] {
    let i = Math.min(Math.floor(this.pos), LAST), p = clamp(this.pos - i); while (i > 0 && !this.built[i + this.kind]?.ready) { i--; p = 0.45; }
    if (i < LAST && !this.built[i + 1 + this.kind]?.ready) p = Math.min(p, 0.45); return [i, p];
  }
  get place() { return this.here()[0]; }
  private sunAt(p: number) { return lerp(0.07, 0.15, ease(-0.15, 0.75, p)); }
  draw() {
    const [i, p] = this.here(); if (this.dead || !this.build(i).ready) return; const [A, B, , g1, g2, g3, r1, r2] = this.targets, two = Math.min(i + 1, LAST);
    // which place comes next, and how open is the gate to it
    const open = i < 2 ? ease(GATE, GATE + 0.24, p) : 0, n = GRADE[i], m = GRADE[two], map = A.texture, flash = i === 2 ? ease(0.72, 0.99, p) : i === LAST ? 1 - ease(0, 0.12, p) : 0;
    this.sun.value = i === LAST ? this.sunAt(p) : this.kind === 'tall' ? 0.11 : 0.36; this.side.value = shots[LAST].sun![this.kind];
    if (open > 0) this.shoot(two, 0, B); this.shoot(i, p, A, B.texture, open);
    (this.fin.uGrade.value as Vector4).set(...([0, 1, 2, 3].map((k) => lerp(n[k], m[k], open)) as [number, number, number, number])); this.fin.uBloom.value = lerp(BLOOM[i], BLOOM[two], open); this.veil += ((i === LAST && !this.clouds.ready(i) ? 0.96 : 0) - this.veil) * (i === LAST ? 0.06 : 1); (this.fin.uFlash.value as Vector4).w = Math.max(flash, this.veil);
    this.pass(this.bright, map, g1, 1 / this.w, 1 / this.h); this.pass(this.blur, g1.texture, g2, 1 / g2.width, 0); this.pass(this.blur, g2.texture, g3, 0, 1 / g3.height); this.fin.uGlow.value = g3.texture; this.fin.uRays.value = 0;
    if (i === LAST) { this.view(i, p); const v = this.common.uView.value as Vector3, U = this.ray.uniforms; (U.uSunAt.value as Vector2).set((this.side.value as number) * v.x * 0.5 + 0.5, ((this.sun.value as number) - v.z) * v.y * 0.5 + 0.5); U.uFirst.value = 1; U.uReach.value = 0.62; this.pass(this.ray, map, r1, this.w / this.h, 1); U.uFirst.value = 0; U.uReach.value = 0.62 / 14; this.pass(this.ray, r1.texture, r2); this.fin.uBeams.value = r2.texture; this.fin.uRays.value = 0.5; }
    this.pass(this.final, map, null); this.view(i, p); const box = this.canvas.getBoundingClientRect(); let any = false;
    for (const t of this.titles) {
      if (!t.mesh || !t.relief) continue; t.mesh.visible = t.show > 0.004; if (!t.mesh.visible) continue; any = true; const q = t.el.getBoundingClientRect(), pad = (t.pad / this.w) * box.width, X = (v: number) => ((v - box.left) / box.width) * 2 - 1, Y = (v: number) => 1 - ((v - box.top) / box.height) * 2, U = t.un!, L = shots[t.shot].light;
      (U.uPlace.value as Vector4).set(X(q.left - pad), Y(q.top - pad), X(q.right + pad), Y(q.bottom + pad)); U.uMap.value = map; U.uGlow.value = g3.texture; (U.uScreen.value as Vector2).set(this.w, this.h); U.uBevel.value = t.bevel; U.uBend.value = t.bevel * 4.2; U.uShow.value = t.show;
      (U.uLamp.value as Vector3).set(L.dir[0] + this.look.x * 0.9, L.dir[1] + this.look.y * 0.5, 0); (U.uLampColor.value as Vector3).set(...L.color);
    }
    if (any) this.r.render(this.glass, this.cam);
    const x = shots[i].petals, y = shots[two].petals; (this.petals[0].uColor.value as Vector3).set(lerp(x[0], y[0], open), lerp(x[1], y[1], open), lerp(x[2], y[2], open)); this.r.render(this.near, this.cam);
  }
  // clouds are drawn a few rows at a time, first for this place, then ahead of time for the next one
  private weather(rush = 0) {
    const [i, go] = this.here(), T = this.time.value as number, job = (k: number, fast: number) => { this.view(k, 0); this.clouds.work(k, this.common.uView.value as Vector3, T, k === LAST ? this.sunAt(k === i ? go : 0) : null, fast); };
    job(i, rush || (this.clouds.ready(i) ? 1 : 3)); if (!this.clouds.ready(i)) return;
    const next = shots.map((_, k) => k).filter((k) => !this.clouds.ready(k) && this.built[k + this.kind]?.ready).sort((a, b) => Math.abs(a - i - 0.1) - Math.abs(b - i - 0.1))[0]; if (next !== undefined) job(next, 1.5); else if (i < LAST && go > 0.4) job(i + 1, 1);
  }
  start() {
    const go = async () => {
      await this.load(0); for (let k = 0; k < 400 && !this.clouds.ready(0) && !this.dead; k++) { this.weather(3); await new Promise((ok) => requestAnimationFrame(ok)); } if (this.dead) return; this.shown = true; this.draw(); this.onReady?.();
      // the place the visitor heads for comes first, then its neighbours
      const rest = async () => { for (;;) { const at = Math.min(this.pos, LAST) + 0.6, next = shots.map((_, k) => k).filter((k) => !this.built[k + this.kind]?.loading).sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0]; if (next === undefined || this.dead) return; await this.load(next); } }; if ('requestIdleCallback' in window) requestIdleCallback(() => void rest(), { timeout: 1500 }); else setTimeout(() => void rest(), 500); this.raf = requestAnimationFrame(this.tick);
    }; void go();
  }
  private tick = (now: number) => {
    if (this.dead) return; this.raf = requestAnimationFrame(this.tick); const full = now - (this.last || now), dt = Math.min(full / 1000, 0.05); this.last = now; if (document.hidden) return; this.time.value = (this.time.value as number) + dt; const T = this.time.value as number, k = 1 - Math.exp(-dt * 2.4);
    this.look.x += (this.aim.x + Math.sin(T * 0.21) * 0.22 - this.look.x) * k; this.look.y += (this.aim.y + Math.sin(T * 0.17 + 1) * 0.16 - this.look.y) * k; const breeze = 0.16 + 0.12 * Math.sin(T * 0.23) + 0.07 * Math.sin(T * 0.61);
    this.wind.x += (breeze + this.gust.x) * dt; this.wind.y += this.gust.y * dt; this.fall += dt * (1 + Math.abs(this.gust.x) * 0.2); this.gust.multiplyScalar(Math.exp(-dt * 1.3)); this.weather(); this.draw();
    // keep it smooth: draw fewer pixels when the device needs too long
    if (full < 400 && !this.busy) { this.spent += full; if (++this.frames === 45) { const mean = this.spent / 45; this.frames = this.spent = 0; if (mean > 27 && this.slow < 3) { this.slow++; this.budget *= 0.62; this.clouds.pace *= 0.7; this.resize(); } else if (mean > 90 && this.slow >= 3) this.onSlow?.(); } }
  };

  // ---------- the visitor
  point(x: number, y: number, dx = 0, dy = 0) { this.aim.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2); this.blow(dx * 0.012, dy * 0.004); }
  rest() { this.aim.set(0, 0); }
  blow(x: number, y = 0) { this.gust.set(clamp(this.gust.x + x, -2.4, 2.4), clamp(this.gust.y + y, -1.6, 1.6)); }
  touch(x: number, y: number): 'water' | 'air' {
    const [i, p] = this.here(); if (i === 0) {
      this.view(0, p); const v = this.common.uView.value as Vector3, c = this.common.uCam.value as Vector3, box = this.canvas.getBoundingClientRect(), X = ((x - box.left) / box.width) * 2 - 1, Y = 1 - ((y - box.top) / box.height) * 2, e = Y / v.y + v.z;
      if (e < -0.012) { const far = c.z / -e; this.rings[this.ring++ % 6].set(c.x + (X / v.x) * far, c.y + far, this.time.value as number, 1); return 'water'; }
    }
    this.blow((x / innerWidth - 0.5) * -1.6); return 'air';
  }
  stop() { this.dead = true; cancelAnimationFrame(this.raf); shots.forEach((_, i) => this.forget(i)); this.targets.forEach((t) => t.dispose()); this.clouds.stop(); this.titles.forEach((t) => t.relief?.texture.dispose()); this.r.dispose(); }
}
