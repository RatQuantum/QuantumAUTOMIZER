// Shows the drawn film on a canvas. Scrolling picks the frame. At a stop the frame gives way to a sharper picture,
// and the lake in it comes alive: small waves, rings where someone touches the water, falling petals, fireflies.
export interface Reel {
  id: string; // changes with every new drawing, so nobody sees an old film from their browser's memory
  frames: number;
  view: [number, number]; // how far the lens sees up and sideways, at a distance of one
  stops: [string, number, number, number][]; // name, first frame, last frame, frame of the sharp picture
  packs: [number[], number[]][]; // for every file: which frames it holds, and how many bytes each one has
  plans: Record<string, number[]>[]; // for every plan and frame: the corners of its glass panel, how visible its name is, and the rest of its words
}

const HORIZON = 0.575, EYE = 1.5; // where the lake ends in the picture, and how high above the water the lens is
const RINGS = 6, SPRITES = 34;
const QUICK = 4, SLOW = 16; // milliseconds for the trial picture: up to QUICK everything is shown, above SLOW nothing moves

const QUAD = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const LAKE = `precision highp float;
uniform sampler2D a,b,pic,water;uniform float blend,rest,t;uniform vec4 map;uniform vec2 view;uniform vec4 ring[${RINGS}];varying vec2 v;
vec2 fold(vec2 u){return vec2(u.x,u.y>1.?2.-u.y:u.y);}
float grain(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)-.5;}
void main(){
  vec2 u=fold(v*map.xy+map.zw);
  vec3 c=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,blend);
  if(rest>0.){
    float far=(u.y-${HORIZON})*2.*view.x,shine=0.;vec2 o=vec2(0.);
    if(far>.006){
      float d=${EYE.toFixed(1)}/far;vec2 p=vec2((u.x-.5)*2.*view.y*d,d);
      o=vec2(.45*sin(p.y*3.1+t*.8),sin(p.y*5.2+p.x*1.3-t*1.15)+.7*sin(p.y*8.7-p.x*2.2-t*1.8)+.4*sin(p.y*15.+p.x*4.-t*2.6))*.0021/(1.+d*.16);
      for(int i=0;i<${RINGS};i++){
        float age=t-ring[i].z;
        if(ring[i].w>0.&&age>0.&&age<5.){
          vec2 e=p-ring[i].xy;float r=length(e)+.001,x=r-age*.62;
          float h=exp(-x*x*22.)*exp(-age*.85)*smoothstep(0.,.25,age)*ring[i].w*cos(x*24.);
          o+=h*vec2(e.x,-e.y)/r*.012/(1.+d*.16);shine+=h*(.6-e.y/r*.4);
        }
      }
    }
    vec2 s=fold(u+o*texture2D(water,u).r);s=mix(u,s,texture2D(water,s).r);
    vec3 z=texture2D(pic,s).rgb;z+=shine*texture2D(water,u).r*.22*(z+.05);
    c=mix(c,z,rest);
  }
  gl_FragColor=vec4(c+grain(gl_FragCoord.xy)*.008,1.);
}`;
const AIR = `attribute vec2 p;attribute vec2 q;attribute vec3 k;varying vec2 c;varying vec3 s;void main(){c=q;s=k;gl_Position=vec4(p,0.,1.);}`;
const PETAL = `precision mediump float;varying vec2 c;varying vec3 s;uniform vec3 light;
void main(){
  if(s.z>.5){float g=exp(-dot(c,c)*5.)*s.x+smoothstep(.2,.05,length(c))*s.x;gl_FragColor=vec4(vec3(1.,.72,.30)*g,0.);return;}
  float w=.50+.30*c.y,e=length(vec2(c.x/w,c.y)),notch=smoothstep(.02,.16,abs(c.x)+(.98-c.y)*.42);
  float m=(1.-smoothstep(1.-s.y,1.,e))*notch*s.x;
  vec3 col=mix(vec3(.93,.50,.64),vec3(1.,.84,.89),smoothstep(-1.,.7,c.y))*light;
  gl_FragColor=vec4(col*m,m);
}`;

function program(gl: WebGLRenderingContext, vert: string, frag: string) {
  const p = gl.createProgram()!;
  for (const [kind, text] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const s = gl.createShader(kind)!;
    gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('The film cannot be shown here');
  return p;
}

const picture = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Missing picture: ${url}`);
  return createImageBitmap(await res.blob());
};

/** `box` is the still picture under the canvas: the film is laid over it, edge on edge. */
export async function player(canvas: HTMLCanvasElement, box: Element, reel: Reel, shape: 'tall' | 'wide') {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false });
  if (!gl) throw new Error('No WebGL');
  const lake = program(gl, QUAD, LAKE), air = program(gl, AIR, PETAL), end = new AbortController();
  const at = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
  const u = { blend: at(lake, 'blend'), rest: at(lake, 'rest'), t: at(lake, 't'), map: at(lake, 'map'), ring: at(lake, 'ring'), light: at(air, 'light') };
  const screen = gl.createBuffer(), sprites = gl.createBuffer(), last = reel.frames - 1;
  gl.bindBuffer(gl.ARRAY_BUFFER, screen);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.useProgram(lake);
  gl.uniform2fv(at(lake, 'view'), reel.view);
  ['a', 'b', 'pic', 'water'].forEach((n, i) => gl.uniform1i(at(lake, n), i));

  // Before anything is loaded, one small picture is drawn a few times against the clock. A device that is too slow for the film
  // (often one without a graphics chip) keeps the still pictures and saves the download; a slower phone gets fewer pixels.
  const trial = async () => {
    let best = Infinity;
    canvas.width = canvas.height = 640;
    gl.uniform1f(u.rest, 1); gl.uniform4f(u.map, 1, 1, 0, 0);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(lake, 'p'), 2, gl.FLOAT, false, 0, 0);
    for (let i = 0; i < 5 && best > (i < 3 ? QUICK : SLOW); i++) {
      if (i > 2) await new Promise((r) => setTimeout(r, 500)); // perhaps the device was only busy: ask again a little later
      await new Promise(requestAnimationFrame);
      gl.viewport(0, 0, i ? 640 : 1, i ? 640 : 1); // the first one only gets the program ready
      const start = performance.now();
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); // reading a pixel waits until the picture is done
      if (i) best = Math.min(best, performance.now() - start);
    }
    return best;
  };
  const pace = await trial();
  if (pace > SLOW) { canvas.width = canvas.height = 1; throw new Error('This device is too slow for the film'); }
  const pixels = 3.2e6 * Math.min(1, QUICK / pace);

  const texture = () => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const fill = (t: WebGLTexture, m: ImageBitmap) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m); };

  // ---- frames: packed files arrive from coarse to fine, so the film can move early and gets smoother while it loads
  const files = new Map<number, Blob>(), open = new Map<number, ImageBitmap>(), busy = new Set<number>();
  const below = (f: number) => { let i = Math.floor(f); while (i > 0 && !files.has(i)) i--; return i; };
  const above = (f: number) => { let i = Math.ceil(f); while (i < last && !files.has(i)) i++; return i; };
  const want = async (i: number, f: number) => {
    const file = files.get(i);
    if (!file || open.has(i) || busy.has(i) || busy.size > 3) return;
    busy.add(i);
    try {
      open.set(i, await createImageBitmap(file));
      while (open.size > 18) { // keep only the neighbours in memory
        const far = [...open.keys()].reduce((x, y) => (Math.abs(y - f) > Math.abs(x - f) ? y : x));
        open.get(far)!.close(); open.delete(far);
      }
    } finally { busy.delete(i); }
  };
  const load = async (n: number) => {
    const [list, sizes] = reel.packs[n];
    const res = await fetch(`./film/${shape}-${n}.bin?v=${reel.id}`, { signal: end.signal });
    if (!res.ok || !res.body) throw new Error('The film did not load');
    const bytes = new Uint8Array(sizes.reduce((x, y) => x + y)), reader = res.body.getReader();
    for (let got = 0, from = 0, k = 0; ;) {
      const { done, value } = await reader.read();
      if (value) { bytes.set(value.subarray(0, bytes.length - got), got); got += value.length; }
      for (; k < list.length && from + sizes[k] <= got; k++) { files.set(list[k], new Blob([bytes.subarray(from, from + sizes[k])], { type: 'image/avif' })); from += sizes[k]; }
      if (done) break;
    }
  };

  // ---- the sharp pictures of the stops
  const sharp = new Map<string, { pic: ImageBitmap; water: ImageBitmap }>();
  const sharpen = async (name: string) => {
    if (sharp.has(name)) return;
    const [pic, water] = await Promise.all([picture(`./view/${name}-${shape}.avif?v=${__PICTURES__}`), picture(`./view/${name}-${shape}-water.webp?v=${__PICTURES__}`)]);
    sharp.set(name, { pic, water });
  };

  await Promise.all([sharpen(reel.stops[0][0]), load(0)]);
  const slow = /2g|3g/.test((navigator as { connection?: { effectiveType?: string } }).connection?.effectiveType ?? '');
  void (async () => {
    for (let n = 1; n < reel.packs.length - (slow ? 2 : 0); n++) { await load(n); if (n === 2) for (const [name] of reel.stops) await sharpen(name); }
  })().catch(() => { /* fewer frames, the film still plays */ });

  // ---- drawing
  const slots = [{ t: texture(), i: -1 }, { t: texture(), i: -1 }], pic = texture(), water = texture();
  const show = (i: number, other?: { i: number }) => {
    const had = slots.find((s) => s.i === i);
    if (had) return had;
    const s = slots.find((x) => x !== other)!;
    fill(s.t, open.get(i)!); s.i = i;
    return s;
  };
  const rings = new Float32Array(RINGS * 4), light = new Float32Array(3), map = new Float32Array(4);
  const drift = Array.from({ length: SPRITES }, (_, i) => ({ x: Math.random(), y: Math.random(), z: Math.random(), a: Math.random() * 6.3, s: i }));
  const mesh = new Float32Array(SPRITES * 6 * 7);
  let ring = 0, rest = 0, stop = -1, clock = 0, seen = -1, speed = 0, waited = 0, W = 1, H = 1;

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2.5), r = box.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    const k = Math.min(dpr, Math.sqrt(pixels / (c.width * c.height)));
    W = canvas.width = Math.round(c.width * k); H = canvas.height = Math.round(c.height * k);
    map.set([c.width / r.width, c.height / r.height, (c.left - r.left) / r.width, (c.top - r.top) / r.height]);
    seen = -1;
  };
  size();

  /** Someone touches the lake: x and y are parts of the canvas, from 0 to 1. */
  const touch = (x: number, y: number, power = 1) => {
    const far = (y * map[1] + map[3] - HORIZON) * 2 * reel.view[0];
    if (far < 0.02 || rest < 0.5) return;
    const d = EYE / far;
    rings.set([(x * map[0] + map[2] - 0.5) * 2 * reel.view[1] * d, d, clock, power], ring * 4);
    ring = (ring + 1) % RINGS;
  };

  /** Draws the film at frame f. `still` is the number of the stop when the visitor has come to rest there, otherwise -1. */
  const draw = (f: number, still: number, seconds: number, hour: number) => {
    if (gl.isContextLost()) return false; // a phone may take the graphics away while the page is in the background
    const dt = Math.min(seconds - clock, 0.1);
    speed += ((seen < 0 ? 0 : f - seen) - speed) * 0.4;
    clock = seconds;

    // open the frames that are needed now, then the ones that come next
    const dir = speed < 0 ? -1 : 1, hop = Math.min(8, Math.max(1, Math.round(Math.abs(speed) * 1.5)));
    want(below(f), f); want(above(f), f);
    for (let n = 1, p = f; n < 7; n++) { p = dir > 0 ? above(Math.floor(p) + hop) : below(Math.ceil(p) - hop); want(p, f); }

    let lo = -1, hi = -1;
    for (const i of open.keys()) { if (i <= f && i > lo) lo = i; if (i >= f && (hi < 0 || i < hi)) hi = i; }
    if (lo < 0) lo = hi;
    if (hi < 0) hi = lo;
    if (lo < 0) return false;
    if (hi - lo > (Math.abs(speed) > 0.05 ? 3 : 1)) { if (f - lo < hi - f) hi = lo; else lo = hi; }

    const name = still < 0 ? '' : reel.stops[still][0], ready = sharp.get(name);
    if (ready && still !== stop && rest === 0) { fill(pic, ready.pic); fill(water, ready.water); stop = still; }
    rest = still >= 0 && still === stop && ready ? Math.min(1, rest + dt * 2.4) : Math.max(0, rest - dt * 7);
    if (rest === 1 && (waited += dt) > 3.2) { waited = 0; touch(Math.random(), 0.7 + Math.random() * 0.28, 0.45); } // a petal lands

    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    gl.useProgram(lake);
    gl.bindBuffer(gl.ARRAY_BUFFER, screen);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(lake, 'p'), 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    const keep = slots.find((s) => s.i === hi), one = show(lo, keep), two = show(hi, one);
    [one.t, two.t, pic, water].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    // two frames melt into each other only while the film runs slowly; in fast motion the glass edges would look double
    const part = hi === lo ? 0 : (f - lo) / (hi - lo), fast = Math.min(1, Math.abs(speed) / Math.max(dt, 0.008) / 30);
    gl.uniform1f(u.blend, Math.max(0, Math.min(1, ((part - 0.5) * 1.5) / Math.max(0.02, 1 - fast) + 0.5)));
    gl.uniform1f(u.rest, stop < 0 ? 0 : rest * rest * (3 - 2 * rest));
    gl.uniform1f(u.t, clock); gl.uniform4fv(u.map, map); gl.uniform4fv(u.ring, rings);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // petals by day, fireflies by night
    const night = Math.max(0, Math.min(1, (hour - 2.6) / 0.4)), tall = H / W, wind = seen < 0 ? 0 : f - seen;
    light.set([1 - night * 0.62, 0.97 - night * 0.55, 1 - night * 0.42]);
    drift.forEach((s, i) => {
      const fly = i > 21, near = 0.5 + s.z * s.z * 1.6;
      s.a += dt * (0.5 + s.z);
      if (fly) { s.x += Math.sin(s.a * 0.7 + i) * dt * 0.012; s.y += Math.cos(s.a * 0.9 + i * 2) * dt * 0.010; }
      else { s.x += (0.012 + 0.02 * Math.sin(s.a * 0.8 + i)) * dt * near; s.y += dt * 0.035 * near - wind * 0.0035 * near; }
      if (s.x > 1.1) s.x -= 1.2; if (s.x < -0.1) s.x += 1.2; if (s.y > 1.1) { s.y -= 1.2; s.x = Math.random(); } if (s.y < -0.1) s.y += 1.2;
      const glow = fly ? night * (0.35 + 0.65 * Math.max(0, Math.sin(s.a * 1.7 + i * 3))) : (1 - night * 0.45) * (0.55 + 0.45 * s.z);
      // fireflies stay above the small words at the bottom
      const y = fly ? 0.5 + (((s.y % 1) + 1) % 1) * 0.27 : s.y, r = (fly ? 0.022 : 0.0125 * near) * (tall > 1 ? 1 : 0.62);
      const flip = fly ? 1 : 0.25 + 0.75 * Math.abs(Math.sin(s.a * 1.3)), c = Math.cos(s.a + i) * r, n = Math.sin(s.a + i) * r;
      [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(([qx, qy], k) => {
        const px = qx * flip * c - qy * n, py = qx * flip * n + qy * c;
        mesh.set([(s.x + px) * 2 - 1, 1 - (y + py / tall) * 2, qx, qy, glow, 0.12 + s.z * s.z * 0.5, fly ? 1 : 0], (i * 6 + k) * 7);
      });
    });
    gl.useProgram(air);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform3fv(u.light, light);
    gl.bindBuffer(gl.ARRAY_BUFFER, sprites); gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.DYNAMIC_DRAW);
    ([['p', 2, 0], ['q', 2, 8], ['k', 3, 16]] as const).forEach(([n, len, off]) => { const l = gl.getAttribLocation(air, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, len, gl.FLOAT, false, 28, off); });
    gl.drawArrays(gl.TRIANGLES, 0, SPRITES * 6);
    seen = f;
    return true;
  };

  const close = () => {
    end.abort();
    open.forEach((m) => m.close()); sharp.forEach((s) => { s.pic.close(); s.water.close(); });
    [...slots.map((s) => s.t), pic, water].forEach((t) => gl.deleteTexture(t));
    [lake, air].forEach((p) => gl.deleteProgram(p)); [screen, sprites].forEach((b) => gl.deleteBuffer(b));
  };
  return { draw, touch, size, close, calm: () => rest === 1 };
}
