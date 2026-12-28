import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RGFormat } from 'three';

// Turns the letters of a title into a relief: for every pixel, how deep inside the letter it lies and how high the glass is there.
export interface Line { text: string; x: number; y: number }
export interface Relief { texture: DataTexture; w: number; h: number }

const FAR = 1e20;
const row = (g: Float32Array, at: number, step: number, n: number, f: Float32Array, v: Uint16Array, z: Float32Array) => {
  v[0] = 0; z[0] = -FAR; z[1] = FAR; f[0] = g[at];
  for (let q = 1, k = 0, s = 0; q < n; q++) {
    f[q] = g[at + q * step];
    do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = FAR;
  }
  for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[at + q * step] = f[r] + (q - r) * (q - r); }
};
const spread = (g: Float32Array, w: number, h: number) => {
  const n = Math.max(w, h), f = new Float32Array(n), v = new Uint16Array(n), z = new Float32Array(n + 1);
  for (let x = 0; x < w; x++) row(g, x, w, h, f, v, z);
  for (let y = 0; y < h; y++) row(g, y * w, 1, w, f, v, z);
};
const smooth = (a: Float32Array, w: number, h: number, r: number) => {
  const b = new Float32Array(a.length), k = 1 / (2 * r + 1);
  const pass = (from: Float32Array, to: Float32Array, n: number, m: number, step: number, next: number) => {
    for (let j = 0; j < m; j++) {
      let s = 0; const at = j * next;
      for (let i = -r; i <= r; i++) s += from[at + Math.min(Math.max(i, 0), n - 1) * step];
      for (let i = 0; i < n; i++) { to[at + i * step] = s * k; s += from[at + Math.min(i + r + 1, n - 1) * step] - from[at + Math.max(i - r, 0) * step]; }
    }
  };
  for (let t = 0; t < 2; t++) { pass(a, b, w, h, 1, w); pass(b, a, h, w, w, 1); }
};

export function relief(lines: Line[], font: string, spacing: string, w: number, h: number, bevel: number): Relief {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.font = font; if ('letterSpacing' in g) g.letterSpacing = spacing;
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  for (const l of lines) g.fillText(l.text, l.x, l.y);
  const px = g.getImageData(0, 0, w, h).data, n = w * h, out = new Float32Array(n), inn = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = px[i * 4 + 3] / 255; out[i] = a === 1 ? 0 : a === 0 ? FAR : Math.max(0, 0.5 - a) ** 2; inn[i] = a === 1 ? FAR : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2; }
  spread(out, w, h); spread(inn, w, h);
  const high = new Float32Array(n), half = new Uint16Array(n * 2);
  for (let i = 0; i < n; i++) { const d = Math.sqrt(inn[i]) - Math.sqrt(out[i]); out[i] = d; const t = 1 - Math.min(Math.max(d / bevel, 0), 1); high[i] = Math.sqrt(1 - t * t); }
  smooth(high, w, h, Math.max(1, Math.round(bevel * 0.13)));
  for (let i = 0; i < n; i++) { half[i * 2] = DataUtils.toHalfFloat(Math.max(-900, Math.min(900, out[i]))); half[i * 2 + 1] = DataUtils.toHalfFloat(high[i]); }
  const texture = new DataTexture(half, w, h, RGFormat, HalfFloatType); texture.minFilter = texture.magFilter = LinearFilter; texture.needsUpdate = true;
  return { texture, w, h };
}
