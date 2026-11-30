// Atmosphere for the cartoon-3d-short studio: windborne particles and 3D clouds.
// Technique from MengTo/Skills (MIT): agent-skills/3d/ride-particles-and-clouds (a fixed seeded instance pool, a wrap
// volume whose boundaries follow the camera while particles keep their world positions, fades at both ends of the
// wrap and in camera depth, light shared with the scene sun; clouds by marching a moving 3D density field and reducing
// transmittance by exp(-density * step)) and 3d-falling-leaves (petals that tumble through face, edge and back, sideways
// slip coupled to the tumble). Everything is a pure function of the frame time (Remotion renders frames out of order).
import * as THREE from "three";
import { NOINK } from "./ink";

export type ParticleKind = "motes" | "pollen" | "fireflies" | "petals" | "spores" | "embers";
export type Layer = { kind: ParticleKind; count: number; span: number; size: number; colors: string[]; rise?: number; wind?: [number, number] };

const VS = /* glsl */ `
  attribute vec4 aSeed; attribute vec4 aSeed2;
  uniform float uTime; uniform vec3 uAnchor; uniform float uSpan; uniform float uSize; uniform float uRise; uniform vec2 uWind;
  uniform float uKind; uniform vec3 uSun;
  varying vec2 vUv; varying float vFade; varying float vLight; varying float vCol; varying float vTw;
  vec3 wrapPos(vec3 p, vec3 c, float span) { return c + mod(p - c + 0.5 * span, span) - 0.5 * span; }
  void main() {
    vUv = uv; vCol = aSeed2.w;
    float t = uTime, ph = aSeed.w * 6.2831;
    // world position: seed field + wind drift + rise/fall + a flutter; wrapped round the anchor (the wrap box follows the
    // camera, the particle keeps its world position)
    vec3 p = (aSeed.xyz - 0.5) * uSpan * vec3(1.0, 0.45, 1.0);
    p.y += uSpan * 0.18;
    float fl = 0.25 + 0.75 * aSeed2.x;
    p.xz += uWind * t * fl;
    p.y += uRise * t * (0.6 + 0.8 * aSeed2.y);
    p += vec3(sin(t * 0.9 * fl + ph), sin(t * 1.3 * fl + ph * 1.7) * 0.6, cos(t * 0.7 * fl + ph)) * 0.25;
    float omega = 1.2 + 2.2 * aSeed2.z, ang = ph + omega * t;
    if (uKind > 3.5 && uKind < 4.5) p.x += -(0.35 / omega) * cos(ang) * 3.0;  // petals: slip fastest when edge-on
    vec3 lo = vec3(uAnchor.x, uAnchor.y, uAnchor.z);
    vec3 w = wrapPos(p, lo, uSpan);
    // fade near the wrap boundary (hidden reset)
    vec3 d = abs(w - lo) / (0.5 * uSpan);
    float edge = 1.0 - smoothstep(0.7, 1.0, max(d.x, max(d.y * 1.2, d.z)));
    float s = uSize * (0.5 + aSeed2.y);
    vec4 mv;
    if (uKind > 3.5 && uKind < 4.5) {
      // petals: a real quad that tumbles (face, edge, back), not a camera-facing sprite
      float r = ang, q = ph + t * (0.6 + aSeed2.x);
      mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(r), sin(r), 0.0, -sin(r), cos(r));
      mat3 ry = mat3(cos(q), 0.0, -sin(q), 0.0, 1.0, 0.0, sin(q), 0.0, cos(q));
      vec3 local = ry * rx * vec3(position.xy * s, 0.0);
      vec3 n = ry * rx * vec3(0.0, 0.0, 1.0);
      vLight = 0.55 + 0.45 * abs(dot(normalize(n), normalize(uSun)));
      mv = modelViewMatrix * vec4(w + local, 1.0);
    } else {
      vLight = 1.0;
      mv = modelViewMatrix * vec4(w, 1.0);
      mv.xy += position.xy * s;
    }
    float depth = -mv.z;
    vFade = edge * smoothstep(0.6, 1.8, depth) * (1.0 - smoothstep(uSpan * 0.55, uSpan * 0.9, depth));
    vTw = 0.6 + 0.4 * sin(t * (2.0 + 4.0 * aSeed2.z) + ph * 3.0);
    gl_Position = projectionMatrix * mv;
  }`;
const FS = /* glsl */ `
  uniform float uKind; uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uTint; uniform float uGain;
  varying vec2 vUv; varying float vFade; varying float vLight; varying float vCol; varying float vTw;
  void main() {
    vec2 q = vUv - 0.5;
    vec3 col = vCol < 0.34 ? uC0 : vCol < 0.67 ? uC1 : uC2;
    if (uKind > 3.5 && uKind < 4.5) {
      // a petal: a rounded teardrop, a darker vein, crisp edge (alpha cut)
      float r = length(q * vec2(1.7, 1.0) + vec2(0.0, 0.12 * (q.y + 0.5)));
      if (r > 0.42 || vFade < 0.02) discard;
      col *= vLight * (0.85 + 0.15 * smoothstep(0.02, 0.0, abs(q.x))) * uTint;
      gl_FragColor = vec4(col, 1.0);
    } else {
      // a soft round speck (motes, pollen, spores) or a glowing core (fireflies, embers)
      float r = length(q) * 2.0;
      float a = (uKind > 1.5 && uKind < 2.5) || uKind > 4.5 ? exp(-r * r * 5.0) * vTw : smoothstep(1.0, 0.35, r);
      a *= vFade;
      if (a < 0.01) discard;
      gl_FragColor = vec4(col * uTint * uGain * a, a);
    }
  }`;
const KIND: Record<ParticleKind, number> = { motes: 0, pollen: 1, fireflies: 2, spores: 3, petals: 4, embers: 5 };

/** one particle layer (an InstancedMesh with a fixed seeded pool) */
class PLayer {
  mesh: THREE.Mesh; mat: THREE.ShaderMaterial; layer: Layer;
  constructor(root: THREE.Object3D, layer: Layer, seed: number) {
    this.layer = layer;
    const plane = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry();
    geo.setIndex(plane.index); geo.setAttribute("position", plane.attributes.position); geo.setAttribute("uv", plane.attributes.uv);
    const n = layer.count, s1 = new Float32Array(n * 4), s2 = new Float32Array(n * 4);
    let h = seed * 9301 + 49297;
    const rnd = () => { h = (h * 9301 + 49297) % 233280; return h / 233280; };
    for (let i = 0; i < n * 4; i++) { s1[i] = rnd(); s2[i] = rnd(); }
    geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(s1, 4));
    geo.setAttribute("aSeed2", new THREE.InstancedBufferAttribute(s2, 4));
    const k = KIND[layer.kind], glow = layer.kind === "fireflies" || layer.kind === "embers" || layer.kind === "motes";
    const c = layer.colors.map((x) => new THREE.Color(x));
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VS, fragmentShader: FS, transparent: k !== 4, depthWrite: k === 4, depthTest: true, side: THREE.DoubleSide,
      blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { uTime: { value: 0 }, uAnchor: { value: new THREE.Vector3() }, uSpan: { value: layer.span }, uSize: { value: layer.size }, uRise: { value: layer.rise ?? 0 },
        uWind: { value: new THREE.Vector2(...(layer.wind ?? [0.25, 0.1])) }, uKind: { value: k }, uSun: { value: new THREE.Vector3(0, 1, 0) },
        uC0: { value: c[0] }, uC1: { value: c[1] ?? c[0] }, uC2: { value: c[2] ?? c[0] }, uTint: { value: new THREE.Color(1, 1, 1) }, uGain: { value: glow ? 1.6 : 1 } },
    });
    geo.instanceCount = n;
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.frustumCulled = false; this.mesh.layers.set(NOINK); this.mesh.renderOrder = k === 4 ? 0 : 3; this.mesh.visible = false;
    root.add(this.mesh);
  }
}

/** cloud layer uniforms added to the sky shader (see cloudGLSL) */
export const cloudUniforms = () => ({ uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uCloud: { value: 0.5 },
  uCLit: { value: new THREE.Color() }, uCMid: { value: new THREE.Color() }, uCShade: { value: new THREE.Color() } });
/** GLSL for the sky's fragment shader: march a moving 3D density field through a cloud slab above the camera,
 *  accumulate sun-lit colour, attenuate by exp(-density * step); quantised into three toon bands with an ink rim. */
export const cloudGLSL = /* glsl */ `
  uniform float uTime; uniform vec3 uSun; uniform float uCloud; uniform vec3 uCLit; uniform vec3 uCMid; uniform vec3 uCShade;
  float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * n3(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
  float cdens(vec3 p) {
    vec3 q = p * 0.0042 + vec3(uTime * 0.012, 0.0, uTime * 0.004);
    float big = fbm(q * 0.6), d = fbm(q * 1.4 + big);
    return clamp((d * 0.75 + big * 0.5) - (0.98 - 0.5 * uCloud), 0.0, 1.0) * 3.2;
  }
  vec4 clouds(vec3 dir) {
    if (dir.y < 0.015) return vec4(0.0);
    float h0 = 260.0, h1 = 420.0, t0 = h0 / dir.y, t1 = h1 / dir.y, len = min(t1 - t0, 1400.0), st = len / 14.0;
    float T = 1.0; float lit = 0.0; float dsum = 0.0;
    for (int i = 0; i < 14; i++) {
      vec3 p = dir * (t0 + (float(i) + 0.5) * st);
      float d = cdens(p);
      if (d > 0.002) {
        float ds = cdens(p + normalize(uSun) * 60.0);
        float L = exp(-ds * 1.6);
        lit += T * (1.0 - exp(-d * st * 0.012)) * L; dsum += T * (1.0 - exp(-d * st * 0.012));
        T *= exp(-d * st * 0.012);
        if (T < 0.03) break;
      }
    }
    float a = 1.0 - T;
    if (a < 0.02) return vec4(0.0);
    float l = lit / max(dsum, 1e-4);
    float band = l > 0.62 ? 1.0 : l > 0.32 ? 0.55 : 0.0;          // toon: three flat bands
    vec3 c = band > 0.9 ? uCLit : band > 0.5 ? uCMid : uCShade;
    float aa = smoothstep(0.08, 0.22, a);
    float rim = smoothstep(0.08, 0.13, a) * (1.0 - smoothstep(0.13, 0.2, a));  // a thin ink rim at the cloud edge
    c = mix(c, uCShade * 0.45, rim * 0.6);
    float far = smoothstep(0.015, 0.12, dir.y);                    // haze the cloud base into the horizon
    return vec4(c, aa * far);
  }`;

export class Atmos {
  private layers: PLayer[] = [];
  constructor(root: THREE.Object3D, all: Layer[]) { all.forEach((l, i) => this.layers.push(new PLayer(root, l, 17 + i * 31))); }
  /** show the layers whose index is in `on`, anchored round `anchor`, tinted by the light (sunDir toward the sun) */
  update(on: number[], t: number, anchor: THREE.Vector3, sunDir: THREE.Vector3, tint: THREE.Color) {
    this.layers.forEach((l, i) => {
      const vis = on.includes(i); l.mesh.visible = vis;
      if (!vis) return;
      const u = l.mat.uniforms; u.uTime.value = t; u.uAnchor.value.copy(anchor); u.uSun.value.copy(sunDir); u.uTint.value.copy(tint);
    });
  }
}
