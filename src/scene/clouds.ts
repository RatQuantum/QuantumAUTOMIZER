import { DataTexture, GLSL3, LinearFilter, Mesh, NoBlending, NearestFilter, NoColorSpace, RawShaderMaterial, RedFormat, RepeatWrapping, RGBAFormat, Scene, UnsignedByteType, Vector2, Vector3, Vector4, WebGL3DRenderTarget, WebGLRenderer, WebGLRenderTarget, type BufferGeometry, type Camera, type IUniform } from 'three';
import { screenVert, tone } from './shaders';

// Real clouds: a ray walks through a volume of noise for every pixel and collects the sunlight that reaches it.
// One picture is built in thin strips over many frames, then blended into the next, so the sky keeps moving without heating the phone.
const noiseFrag = /* glsl */ `
precision highp float; precision highp int; out vec4 o; uniform float uSlice, uSize;
vec3 h3(ivec3 p, int f) { p = ((p % f) + f) % f; uvec3 q = uvec3(p) * uvec3(1597334673u, 3812015801u, 2798796415u); uint n = (q.x ^ q.y ^ q.z); uvec3 r = n * uvec3(1597334673u, 3812015801u, 2798796415u); r ^= r >> 15u; r *= 2246822519u; r ^= r >> 13u; return vec3(r) / 4294967295.; }
float worley(vec3 p, int f) { p *= float(f); ivec3 i = ivec3(floor(p)); vec3 k = fract(p); float m = 9.; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { ivec3 c = ivec3(x, y, z); vec3 d = vec3(c) + h3(i + c, f) - k; m = min(m, dot(d, d)); } return 1. - clamp(sqrt(m), 0., 1.); }
float corner(ivec3 i, ivec3 a, vec3 k, int f) { return dot(normalize(h3(i + a, f) * 2. - 1. + 1e-4), k - vec3(a)); }
float perlin(vec3 p, int f) { p *= float(f); ivec3 i = ivec3(floor(p)); vec3 k = fract(p), w = k * k * k * (k * (k * 6. - 15.) + 10.); ivec2 e = ivec2(0, 1); return mix(mix(mix(corner(i, e.xxx, k, f), corner(i, e.yxx, k, f), w.x), mix(corner(i, e.xyx, k, f), corner(i, e.yyx, k, f), w.x), w.y), mix(mix(corner(i, e.xxy, k, f), corner(i, e.yxy, k, f), w.x), mix(corner(i, e.xyy, k, f), corner(i, e.yyy, k, f), w.x), w.y), w.z); }
void main() {
  vec3 p = vec3(gl_FragCoord.xy, uSlice + .5) / uSize; float a = 0., s = 0., k = 1.; int f = 4; for (int i = 0; i < 5; i++) { a += perlin(p, f) * k; s += k; k *= .56; f *= 2; } a = clamp(a / s * 1.5 + .5, 0., 1.);
  float w = worley(p, 5) * .62 + worley(p, 10) * .26 + worley(p, 20) * .12, fine = worley(p, 9) * .58 + worley(p, 18) * .28 + worley(p, 32) * .14; o = vec4(clamp((a - (1. - w) * .62) / (1. - (1. - w) * .62), 0., 1.), fine, w, a);
}`;

const cloudFrag = /* glsl */ `
precision highp float; precision highp sampler3D; in vec2 vN; out vec4 o;
uniform sampler3D uVol; uniform sampler2D uBlue; uniform vec3 uView, uSunDir, uSunCol, uSkyCol, uLowCol, uHazeCol; uniform vec2 uSlab, uFar, uStep; uniform vec4 uForm, uLook, uClear; uniform float uTime, uSea, uFrame; uniform int uSteps, uRays; ${tone}
float level;
float dens(vec3 p, float fine) {
  float h = (p.z - uSlab.x) / (uSlab.y - uSlab.x); level = h; if (h <= 0. || h >= 1.) return 0.; vec3 q = p / uForm.x + vec3(uTime * uForm.w, uTime * uForm.w * .35, 0.); vec4 n = textureLod(uVol, q, 0.); float map = textureLod(uVol, vec3(q.xy * .19 + .37, .31), 0.).a, big = textureLod(uVol, vec3(q.xy * .43 - .2, .77), 0.).b, shape;
  if (uSea > .5) { float top = clamp(.34 + (map - .5) * 1.9 + (big - .5) * .55, .10, 1.); float v = n.r * .55 + n.b * .62 - .10; shape = v - smoothstep(.0, top, h) * .92 + (1. - smoothstep(0., top * .55, h)) * .5; }
  else { float dist = length(p.xy); float c = clamp((map - .5) * 2.6 + uForm.y - smoothstep(uClear.w, uClear.z, dist) * 1.2, 0., 1.); float crown = clamp(.22 + c * .85 + (big - .5) * .7, .12, 1.); float v = n.r * .6 + n.b * .55 - .08; shape = v * smoothstep(0., .25, c) - smoothstep(.10, crown, h) * .80 - (1. - smoothstep(0., .06, h)) * .8 - (1. - smoothstep(0., .5, c)) * .35; }
  if (shape <= 0.) return 0.; if (fine > 0.) { float e = textureLod(uVol, q * 4.3 + vec3(0., 0., uTime * uForm.w * 2.), 0.).g * .62 + textureLod(uVol, q * 13.7 - vec3(uTime * uForm.w * 3.), 0.).g * .38; shape -= (1. - e) * uLook.x * (1. - smoothstep(0., .6, shape)) * fine; }
  return clamp(shape * uLook.y, 0., 1.);
}
float hg(float c, float g) { float k = 1. + g * g - 2. * g * c; return (1. - g * g) / (12.566 * k * sqrt(k)); }
void main() {
  o = vec4(0.); vec2 r = vec2(vN.x / uView.x, vN.y / uView.y + uView.z); vec3 rd = normalize(vec3(r.x, 1., r.y)); float a = uSlab.x / rd.z, b = uSlab.y / rd.z, t0 = min(a, b), t1 = min(max(a, b), uFar.y); if (t1 < 0. || t0 >= t1) return; t0 = max(t0, 0.);
  float cs = dot(rd, uSunDir), T = 1., end = min(t1, t0 + uFar.x), jit = fract(texelFetch(uBlue, ivec2(gl_FragCoord.xy) & 31, 0).r + uFrame * .61803), back = fract(texelFetch(uBlue, (ivec2(gl_FragCoord.xy) + ivec2(13, 7)) & 31, 0).r + uFrame * .61803); vec3 L = vec3(0.); float seen = 0., sum = 0.;
  vec3 ph = vec3(mix(hg(cs, .66), hg(cs, -.20), .45), mix(hg(cs, .363), hg(cs, -.11), .45), mix(hg(cs, .2), hg(cs, -.06), .45)); float st = uLook.z, t = t0 + (uStep.x + t0 * uStep.y) * jit; int close = 0;
  for (int i = 0; i < 160; i++) {
    if (i >= uSteps || t > end) break; float big = uStep.x + t * uStep.y; vec3 p = rd * t;
    // long steps through clear air; at the first touch of cloud go back a little and look closely
    if (close == 0) { if (dens(p, 0.) > 0.) { close = 5; t = max(t - big * .85, t0); } else t += big; continue; }
    float dt = big * .3, d = dens(p, 1.); t += dt; if (d <= .003) { close--; continue; } close = 5; float h = level, tau = 0.; vec3 q = p;
    for (int j = 0; j < 6; j++) { if (j >= uRays) break; q += uSunDir * st * (float(j) + back) * (1. + float(j) * .55); tau += dens(q, j < 1 ? .6 : 0.) * st * (1. + float(j) * 1.1); }
    tau *= uForm.z; float sun = exp(-tau) * ph.x + .62 * exp(-tau * .30) * ph.y + .384 * exp(-tau * .09) * ph.z, powder = 1. - exp(-d * uForm.z * st * 2.4); vec3 S = uSunCol * sun * mix(1., powder, .55) * 12.566 + mix(uLowCol, uSkyCol, smoothstep(0., .85, h)) * (.35 + .65 * h) * uLook.w * (.55 + .45 * (1. - d));
    float e = exp(-d * uForm.z * dt), w = T * (1. - e); L += S * w; seen += t * w; sum += w; T *= e; if (T < .012) { T = 0.; break; }
  }
  float al = 1. - T; if (al <= .002) return; float dist = seen / max(sum, 1e-4); vec3 c = mix(L / al, uHazeCol, (1. - exp(-pow(dist / uClear.x, 1.25))) * uClear.y); al *= 1. - smoothstep(uFar.y * .72, uFar.y, dist); o = vec4(tone(c) * al, al);
}`;

// blue noise, 32 x 32: spreads the samples so evenly that a light blur hides them
const BLUE =
  '/wAAHwAARwAnAE0GAAAiAAgANQACTR0AOwAADE4iAAAAOlwAADcZYAAAZwBEAABcAABmAD8AAAAJWAAAZQAwAAAAKwBPAAAAAD0cAAArAABIFwAAAGAAAABGHgAAAAAaYwsAAAQAABAALQAAEVQAADIAAA4oABMwAAAANgAHQgAAAAAAaCUAVwAAAF4AAAQAHgAATAAAVAAAAAAVWwAAUgA9HEgAMwBBAAFKADYAAD9pAF03AABAZQUnTgAAAAAkAAAAWgAAAAAgagAAJAAATwAAAAEAABoAAAAAPQAsAA8AMAAAGAANAFAAABQAYQwAKREAACMAAAAAXQAAAGlJAFUAAwAAO2EAAAAuPgAAAAAAAEYAWQBKKzgNACAAAAAAAAAiAFAAACoHAFoAAEcdVzkAAC8ACAAAAABMAABfGTcAZEQAABIAAEUAAAAFAAAAAGYZAAAAZBIAAAAyAEEACgAALQAANABmABkAJWQAMQAJAABTPwAAAEJYABAAAAAAHVkACQBWIAAAUgA5AABQACYAAA8AITUAGAAmAABRKAAAAAAAAAAAPgAOAAAAFgAAYEkAAAAAXwAAAABhAwAASQ45ABhIAAAAAC4AWwBCAgAAOgAqAAACTgAvAAA8AAAAAABSaSwAAF8ASwAgAAAAABwAC1kAQQAAagxHAAAVMQBjIQAAAAA4FAAACgAANFUAZwAAAAAXACUAAAAfAABZAEQAAAkAACMAAABDAGISACoATQA0AFQAADlaAABQAAAEAAAzAFtBAFRnACgAAAAAAA0AIQAIAAAAEAAABwAnAAAAAE4TAAAAGgAzAAMASTcAAEBeAABGLGMAQwAxZgA7GwApAAAAAAYAAABRAFwAFgAAAAAAABsAAAAdAAAASwAAC2AAPR8ATAA8DwAAHwAAAFMALwAAVwADAFIAABQAAFYAAAAAADBeAAAAZAAuAD9jJAAAEzoAAGo2ACZdAAA0ABZFAARoAAAnABtDAAAACwAAAABNACIASAAAAEAAAAAAACwAVQAAEQAAAAAHAEsAADIAAGcAAAAUAAoAABsATABlAAAcNQBFAFM2AFgAGAAAVw5CAAVeMgBYAC0AAAAlAAA8AAAAAAABAAArAAAAOgAeAAApAAAAAAAASmIAOFoNAE8IAFwAJGUAAA9iACYAAGIAAABRABo+IwAVAAUAAAAhAAAAEUAAAEoAAABGAgBPAAAXOAAAaAAAAAAAAEUAADMAACoAAAAWADseAAAAAC0MRAAAEABHBgBRNQApahcAYQBDaVUAMQBbAAAvVgBoAAAAAABdLgAAAF8SAAAAVgAAEwAABgAAAAoAAAAAFTwAAFMjAAAAAAAoAAAAPgAAAQ==';
const blueNoise = () => { const t = new DataTexture(Uint8Array.from(atob(BLUE), (c) => c.charCodeAt(0)), 32, 32, RedFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true; return t; };

interface Weather { sun: number[]; sunCol: number[]; sky: number[]; low: number[]; haze: number[]; slab: number[]; far: number[]; step: number[]; form: number[]; look: number[]; clear: number[]; sea?: boolean; ref: number; at: number }
// one kind of weather for each place of the walk
export const weather: Weather[] = [
  { sun: [0.84, -0.4, 0.27], sunCol: [1.7, 0.86, 0.5], sky: [0.42, 0.42, 0.7], low: [0.46, 0.3, 0.44], haze: [1, 0.62, 0.46], slab: [900, 2600], far: [17000, 28000], step: [70, 0.03], form: [4200, 0.74, 0.012, 0.0022], look: [0.42, 2.5, 70, 0.9], clear: [30000, 0.85, 9000, 14000], ref: 1500, at: 50 },
  { sun: [0.66, -0.6, 0.4], sunCol: [1.1, 0.78, 0.56], sky: [0.44, 0.5, 0.86], low: [0.5, 0.42, 0.62], haze: [1.05, 0.8, 0.68], slab: [1500, 3600], far: [15000, 26000], step: [60, 0.035], form: [3000, 0.58, 0.02, 0.0022], look: [0.42, 2.6, 60, 0.92], clear: [26000, 0.7, 2600, 4600], ref: 2200, at: 30 },
  { sun: [0.11, 1, 0.4], sunCol: [0.1, 0.12, 0.17], sky: [0.07, 0.11, 0.27], low: [0.03, 0.05, 0.14], haze: [0.09, 0.14, 0.32], slab: [1500, 3000], far: [15000, 26000], step: [80, 0.04], form: [3600, 0.52, 0.007, 0.0022], look: [0.6, 1.9, 70, 1], clear: [26000, 0.7, 2600, 4800], ref: 2000, at: 90 },
  { sun: [0, 1, 0.115], sunCol: [1.22, 0.64, 0.32], sky: [0.5, 0.42, 0.8], low: [0.44, 0.24, 0.46], haze: [1.02, 0.62, 0.42], slab: [-360, -30], far: [9000, 16000], step: [9, 0.03], form: [620, 0.5, 0.05, 0.0024], look: [0.5, 2.4, 12, 1], clear: [5200, 0.92, 0, 0], sea: true, ref: -110, at: 10 },
];

interface Sky { t: WebGLRenderTarget[]; key: number[]; old: number; cur: number; next: number; row: number; since: number; seed: number; ready: boolean }
export class Clouds {
  private vol?: WebGL3DRenderTarget; private slice = 0; private skies: (Sky | null)[] = [null, null, null, null]; private scene = new Scene(); private mesh: Mesh; private noise: RawShaderMaterial; private march: RawShaderMaterial; private w = 2; private h = 2; private u: Record<string, IUniform>;
  readonly N: number; pace = 1;
  constructor(private r: WebGLRenderer, private cam: Camera, quad: BufferGeometry, private phone: boolean) {
    this.N = phone ? 72 : 96; const raw = (f: string, uniforms: Record<string, IUniform>) => new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: screenVert, fragmentShader: f, uniforms, depthTest: false, depthWrite: false, blending: NoBlending });
    this.noise = raw(noiseFrag, { uSlice: { value: 0 }, uSize: { value: this.N } });
    this.u = { uVol: { value: null }, uBlue: { value: blueNoise() }, uView: { value: new Vector3() }, uSunDir: { value: new Vector3() }, uSunCol: { value: new Vector3() }, uSkyCol: { value: new Vector3() }, uLowCol: { value: new Vector3() }, uHazeCol: { value: new Vector3() }, uSlab: { value: new Vector2() }, uFar: { value: new Vector2() }, uStep: { value: new Vector2() }, uForm: { value: new Vector4() }, uLook: { value: new Vector4() }, uClear: { value: new Vector4() }, uTime: { value: 0 }, uSea: { value: 0 }, uFrame: { value: 0 }, uSteps: { value: phone ? 84 : 110 }, uRays: { value: phone ? 5 : 6 } };
    this.march = raw(cloudFrag, this.u); this.mesh = new Mesh(quad, this.noise); this.mesh.frustumCulled = false; this.scene.add(this.mesh);
  }
  size(w: number, h: number) { this.w = Math.max(2, Math.round(w)); this.h = Math.max(2, Math.round(h)); this.skies.forEach((_, i) => this.forget(i)); }
  forget(i: number) { this.skies[i]?.t.forEach((t) => t.dispose()); this.skies[i] = null; }
  // the block of noise the clouds are cut from
  private grow(slices: number) {
    if (!this.vol) { const v = (this.vol = new WebGL3DRenderTarget(this.N, this.N, this.N, { depthBuffer: false, generateMipmaps: false })); v.texture.format = RGBAFormat; v.texture.type = UnsignedByteType; v.texture.minFilter = v.texture.magFilter = LinearFilter; v.texture.wrapS = v.texture.wrapT = v.texture.wrapR = RepeatWrapping; v.texture.colorSpace = NoColorSpace; this.u.uVol.value = v.texture; }
    this.mesh.material = this.noise; for (let k = 0; k < slices && this.slice < this.N; k++, this.slice++) { this.noise.uniforms.uSlice.value = this.slice; this.r.setRenderTarget(this.vol, this.slice); this.r.render(this.scene, this.cam); }
  }
  private sky(i: number): Sky {
    return (this.skies[i] ??= { t: [0, 1, 2].map(() => { const t = new WebGLRenderTarget(this.w, this.h, { depthBuffer: false, generateMipmaps: false, minFilter: LinearFilter, magFilter: LinearFilter }); t.texture.colorSpace = NoColorSpace; return t; }), key: [0, 0, 0], old: 0, cur: 0, next: 0, row: 0, since: 0, seed: 1, ready: false });
  }
  ready(i: number) { return !!this.skies[i]?.ready; }
  // draw a few more rows of the picture that comes next
  work(i: number, view: Vector3, now: number, sun: number | null, rush = 1) {
    if (this.slice < this.N) { this.grow(Math.ceil(this.N / 12) * rush); return; } const s = this.sky(i), W = weather[i], U = this.u; const every = this.phone ? 34 : 26, full = 1.1;
    if (s.row === 0) { if (s.ready && now - s.since < full * 0.98) return; s.key[s.next] = now + (s.ready ? full : 0); s.seed++; }
    const v3 = (n: string, a: number[]) => (U[n].value as Vector3).set(a[0], a[1], a[2]), v4 = (n: string, a: number[]) => (U[n].value as Vector4).set(a[0], a[1], a[2], a[3]); const d = [...W.sun]; if (sun !== null) d[2] = Math.max(sun, 0.05); (U.uSunDir.value as Vector3).set(d[0], d[1], d[2]).normalize();
    v3('uSunCol', W.sunCol); v3('uSkyCol', W.sky); v3('uLowCol', W.low); v3('uHazeCol', W.haze); (U.uSlab.value as Vector2).set(W.slab[0], W.slab[1]); (U.uFar.value as Vector2).set(W.far[0], W.far[1]); (U.uStep.value as Vector2).set(W.step[0], W.step[1]); v4('uForm', W.form); v4('uLook', W.look); v4('uClear', W.clear); U.uSea.value = W.sea ? 1 : 0; (U.uView.value as Vector3).copy(view); U.uTime.value = s.key[s.next] + W.at; U.uFrame.value = s.seed % 16;
    const t = s.t[s.next], rows = Math.max(2, Math.ceil((this.h / every) * this.pace * rush)); this.mesh.material = this.march; t.scissorTest = true; t.scissor.set(0, s.row, this.w, Math.min(rows, this.h - s.row)); this.r.setRenderTarget(t); this.r.render(this.scene, this.cam); t.scissorTest = false; s.row += rows;
    if (s.row >= this.h) { s.row = 0; s.old = s.ready ? s.cur : s.next; s.cur = s.next; s.next = [0, 1, 2].find((k) => k !== s.old && k !== s.cur)!; s.since = now; s.ready = true; }
  }
  // the two pictures to blend, how far the blend is, and how far each has drifted since it was made
  use(i: number, un: Record<string, IUniform>, now: number) {
    const s = this.skies[i]; if (!s?.ready) { un.uShow.value = 0; return; } const W = weather[i]; un.uOld.value = s.t[s.old].texture; un.uNew.value = s.t[s.cur].texture; const v = W.form[3] * W.form[0]; un.uShow.value = 1; (un.uBlend.value as Vector4).set(Math.min(Math.max((now - s.since) / 1.1, 0), 1), (v * (now - s.key[s.old])) / W.ref, (v * (now - s.key[s.cur])) / W.ref, 0); (un.uPx.value as Vector2).set(1 / this.w, 1 / this.h);
  }
  stop() { this.skies.forEach((_, i) => this.forget(i)); this.vol?.dispose(); (this.u.uBlue.value as DataTexture).dispose(); this.noise.dispose(); this.march.dispose(); }
}
