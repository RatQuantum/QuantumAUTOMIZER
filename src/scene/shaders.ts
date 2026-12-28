// Everything is drawn in screen colours with simple alpha layers, from back to front.
const project = /* glsl */ `
uniform vec3 uCam;   // where the visitor stands
uniform vec3 uView;  // 2 / width, 2 / height and centre of the visible frame
vec4 project(vec3 p, float hold) { float w = p.y - uCam.y; return vec4((p.x - uCam.x * hold) * uView.x, ((p.z - 1.6 - (uCam.z - 1.6) * hold) - uView.z * w) * uView.y, w - .1, w); }
`;
const noise = /* glsl */ `
uniform sampler2D uNoise; uniform float uTime;
float fbm(vec2 p) { return texture(uNoise, p).r; }
`;

// bright light rolls off softly, as on film
export const tone = /* glsl */ `vec3 tone(vec3 c) { return c * (1. + c * .10) / (1. + c * .38) * 1.18; }`;

export const screenVert = /* glsl */ `
in vec3 position; out vec2 vN; void main() { vN = position.xy; gl_Position = vec4(position.xy, 0., 1.); }
`;

export const skyFrag = /* glsl */ `
precision highp float; in vec2 vN; out vec4 o; ${noise} ${tone}
uniform vec3 uView; uniform float uTop, uFlip, uSun, uSide; uniform int uPlace; uniform vec3 uStops[5]; uniform vec4 uAt;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 r = vec2(vN.x / uView.x, vN.y / uView.y + uView.z); r.y *= uFlip; float s = r.y / uTop, e = clamp(s, 0., 1.1);
  vec3 c = mix(uStops[0], uStops[1], smoothstep(0., uAt.x, e)); c = mix(c, uStops[2], smoothstep(uAt.x, uAt.y, e)); c = mix(c, uStops[3], smoothstep(uAt.y, uAt.z, e)); c = mix(c, uStops[4], smoothstep(uAt.z, uAt.w, e));
  float wind = uTime * .0011;
  if (uPlace == 2) {                                             // night: stars and a moon with a thin veil of cloud
    vec2 g = r * 46.; vec2 id = floor(g); float h = hash(id); vec2 q = fract(g) - .5 - (vec2(hash(id + 3.1), hash(id + 7.7)) - .5) * .7; float tw = .6 + .4 * sin(uTime * (1. + h * 2.) + h * 40.);
    c += vec3(.80, .88, 1.) * smoothstep(.055, .0, length(q)) * step(.80, h) * (h - .72) * 3.2 * tw * smoothstep(.12, .5, e);
    vec2 m = r - vec2(uSun, uTop * mix(.66, .78, step(.2, uSun))); float d = length(m), R = .043; float disc = smoothstep(R + .0006, R - .0006, d); float seas = fbm(m * 5. + .3) * .6 + fbm(m * 13. + .2) * .4; c = mix(c, vec3(1.42, 1.34, 1.16) * (.62 + .50 * smoothstep(.30, .66, seas)) * (1. - .22 * smoothstep(R * .6, R, d)), disc); c += vec3(.26, .36, .66) * exp(-max(d - R, 0.) * 9.) * .42 * (1. - disc) + vec3(.55, .56, .60) * exp(-max(d - R, 0.) * 60.) * .30 * (1. - disc);
    float v = smoothstep(.46, .78, fbm(vec2(r.x * .30 + wind, r.y * .95))); c = mix(c, vec3(.13, .17, .29) + vec3(.34, .38, .46) * exp(-d * 9.), v * .55);
  } else {                                                       // high, thin veils far above the big clouds
    float a = fbm(vec2(r.x * .16 + wind, r.y * .75 + .2)), b = fbm(vec2(r.x * .40 - wind * 1.4, r.y * 2.1)), v = smoothstep(.52, .84, a * .68 + b * .34); c = mix(c, uPlace == 1 ? vec3(1.15, 1.02, .98) : uPlace == 0 ? vec3(1.10, .62, .60) : vec3(1.12, .56, .46), v * smoothstep(.22, .7, e) * .38);
  }
  if (uPlace == 3) { float d = length(r - vec2(uSide, uSun)); c += vec3(1., .48, .16) * exp(-d * 6.) * .34; c = mix(c, vec3(2.3, 1.95, 1.35), smoothstep(.0262, .0244, d)); c += vec3(1., .62, .26) * exp(-max(d - .024, 0.) * 40.) * .42; }
  c = tone(c);
  o = vec4(c, 1.);
}
`;

export const cloudFrag = /* glsl */ `
precision highp float; in vec2 vN; out vec4 o; uniform sampler2D uOld, uNew; uniform vec4 uBlend; uniform vec2 uPx; uniform vec3 uView; uniform float uFlip, uShow, uPower;
vec4 four(sampler2D t, vec2 u) { vec4 s = vec4(0.); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) s += texture(t, u + vec2(x, y) * uPx); return s / 9.; }
void main() { if (uShow < .5) { o = vec4(0.); return; } float e = (vN.y / uView.y + uView.z) * uFlip; vec2 u = vec2(vN.x, (e - uView.z) * uView.y) * .5 + .5; if (u.y < 0. || u.y > 1.) { o = vec4(0.); return; } vec2 k = uBlend.yz * e * uView.x * .5; o = mix(four(uOld, u + vec2(k.x, 0.)), four(uNew, u + vec2(k.y, 0.)), uBlend.x) * uPower; }
`;

// light falling through the trees
export const beamFrag = /* glsl */ `
precision highp float; in vec3 vP; out vec4 o; ${noise}
uniform vec3 uColor; uniform vec4 uBand; uniform float uAlpha; uniform vec2 uLean;
void main() { vec2 p = vP.xz; float s = dot(p, vec2(uLean.y, -uLean.x)) / uBand.z, l = dot(p, uLean) / uBand.z; float a = fbm(vec2(s * .9 + uTime * .0016, l * .035 + uTime * .002)), b = fbm(vec2(s * 2.3 - uTime * .0024, l * .06 + .4)); float k = smoothstep(.50, .80, a * .66 + b * .36); float z = (vP.z - uBand.x) / (uBand.y - uBand.x); k *= smoothstep(0., .35, z) * smoothstep(1., .55, z); o = vec4(uColor * k * uAlpha, 0.); }
`;

// fireflies around the lanterns
export const flyVert = /* glsl */ `
precision highp float; in vec3 position; in vec4 aSeed; out vec2 vQ; out float vA; uniform float uTime, uShow; ${project}
void main() { float t = uTime * (.10 + .08 * aSeed.w); vec3 p = vec3((aSeed.x - .5) * 11. + sin(t * 3.1 + aSeed.y * 40.) * .8, 5. + aSeed.y * 17., .25 + aSeed.z * 2.6 + sin(t * 4.3 + aSeed.x * 60.) * .35); float pulse = smoothstep(.1, 1., sin(uTime * (.7 + aSeed.w) + aSeed.z * 50.) * .5 + .5); vA = pulse * uShow; vQ = position.xy; gl_Position = project(p + vec3(position.x, 0., position.y) * .13, 1.); }
`;
export const flyFrag = /* glsl */ `
precision highp float; in vec2 vQ; in float vA; out vec4 o; void main() { float d = length(vQ); float k = exp(-d * d * 60.) * 1.4 + exp(-d * d * 9.) * .30 * smoothstep(1., .4, d); o = vec4(vec3(1., .80, .34) * k * vA, 0.); }
`;

export const cardVert = /* glsl */ `
precision highp float; in vec3 position; out vec3 vP; uniform float uFlip, uHold, uSlide; ${project}
void main() { vP = position; vec3 p = position; p.x += uSlide; p.z *= uFlip; gl_Position = project(p, uHold); }
`;
export const cardFrag = /* glsl */ `
precision highp float; in vec3 vP; out vec4 o; ${noise}
uniform sampler2D uMap, uDark; uniform vec4 uRect; uniform vec3 uShot, uTint; uniform float uSway, uLight, uWave, uNight, uAlpha, uGround, uSize; uniform vec4 uHaze;
void main() {
  vec2 uv = vec2(.5 + vP.x / vP.y * uShot.x, uShot.z - (vP.z - 1.6) / vP.y * uShot.y);
  if (uSway > 0.) { vec2 k = vP.xz / uSize; float a = texture(uNoise, k * 1.3 + vec2(uTime * .021, uTime * .008)).r - .5, b = texture(uNoise, k * 3.1 - vec2(uTime * .035, .3)).r - .5; uv += vec2(a * 1.6 + b * .8, b * .9) * uSway; }
  vec2 q = (uv - uRect.xy) * uRect.zw; vec4 c = texture(uMap, q);
  if (uNight > 0.) { float w = uGround > 0. ? clamp(vP.y / 33., 0., 1.) * .8 : uWave; float on = smoothstep(0., .22, uLight * 1.1 - w); on *= .94 + .06 * sin(uTime * 7.3 + w * 40.) * sin(uTime * 3.1 + w * 17.); vec4 n = texture(uDark, q); c = mix(n, c, on); }
  if (uGround > 0.) c *= smoothstep(0., .02, q.x) * smoothstep(1., .98, q.x) * step(q.y, 1.);
  c.rgb = mix(c.rgb, uHaze.rgb * c.a, uHaze.a); c.rgb *= uTint; o = c * uAlpha;
}
`;

export const mistFrag = /* glsl */ `
precision highp float; in vec3 vP; out vec4 o; ${noise}
uniform vec3 uColor; uniform vec4 uBand; uniform float uAlpha; // band: bottom, top, size, speed
void main() { float z = (vP.z - uBand.x) / (uBand.y - uBand.x); float a = fbm(vec2(vP.x / uBand.z + uTime * uBand.w, vP.z / uBand.z * 2.4 + .3)), b = fbm(vec2(vP.x / uBand.z * 2.7 - uTime * uBand.w * 1.7, vP.z / uBand.z * 5. + .7)); float k = smoothstep(.0, .22, z) * smoothstep(1., .25, z) * smoothstep(.34, .72, a * .7 + b * .36); o = vec4(uColor, 1.) * k * uAlpha; }
`;

export const portalVert = /* glsl */ `
precision highp float; in vec3 position; out vec3 vP; out vec4 vS; uniform float uFlip, uHold; ${project}
void main() { vP = position; vS = project(position, 1.); vec3 p = position; p.z *= uFlip; gl_Position = project(p, 1.); }
`;
export const portalFrag = /* glsl */ `
precision highp float; in vec3 vP; in vec4 vS; out vec4 o; uniform sampler2D uNext; uniform float uAlpha; uniform vec4 uGate;
void main() { vec2 s = vS.xy / vS.w * .5 + .5; float rise = (vP.z - uGate.z) / (uGate.w - uGate.z); float k = smoothstep(rise * .35, rise * .35 + .65, uAlpha) * smoothstep(0., .05, rise); o = vec4(texture(uNext, clamp(s, 0., 1.)).rgb, 1.) * k; }
`;

export const waterFrag = /* glsl */ `
precision highp float; in vec2 vN; out vec4 o; ${noise}
uniform sampler2D uMirror; uniform vec3 uCam, uView; uniform vec4 uRings[6];
float wave(vec2 p) { return fbm(p * .11 + vec2(uTime * .010, uTime * .004)) * .62 + fbm(p * .37 - vec2(uTime * .013, -uTime * .009)) * .30 + fbm(p * 1.3 + vec2(uTime * .02, uTime * .017)) * .10; }
void main() {
  float e = vN.y / uView.y + uView.z; float x = vN.x / uView.x; float far = uCam.z / max(-e, 1e-4); vec2 p = vec2(uCam.x + x * far, uCam.y + far); float shore = smoothstep(0., .004, -e);
  float near = smoothstep(46., 4., far); vec2 h = vec2(.09, 0.) * (1. + far * .05); float w0 = wave(p); vec2 g = vec2(wave(p + h.xy) - w0, wave(p + h.yx) - w0) / h.x; float fine = 0.;
  for (int i = 0; i < 6; i++) { float a = uTime - uRings[i].z; if (a > 0. && a < 7.) { vec2 d = p - uRings[i].xy; float r = length(d) + 1e-3, f = r - a * .62; float s = sin(f * 21.) * exp(-f * f * 5.) * exp(-a * .55) * uRings[i].w; g += d / r * s * .85; fine += s; } }
  vec2 off = g * mix(.004, .030, near) * vec2(.55, 1.); vec2 uv = vN * .5 + .5 + off * vec2(uView.x, uView.y) * .5; vec3 m = texture(uMirror, clamp(uv, .002, .998)).rgb;
  float steep = clamp(-e * 2.6, 0., 1.); vec3 deep = mix(vec3(.20, .25, .36), vec3(.055, .105, .155), steep); vec3 c = mix(m, deep, .10 + .46 * steep * steep); c += vec3(1., .86, .80) * max(g.y, 0.) * near * .10 + vec3(1., .93, .90) * max(fine, 0.) * .10;
  float veil = smoothstep(.45, .75, fbm(vec2(p.x * .012 + uTime * .002, p.y * .02))) * smoothstep(14., 60., far); c = mix(c, vec3(.98, .86, .84), veil * .26); o = vec4(c, 1.) * shore;
}
`;

export const petalVert = /* glsl */ `
precision highp float; in vec3 position; in vec4 aSeed; in vec4 aMore; out vec2 vQ; out vec3 vC; out float vA, vSoft; ${project}
uniform float uTime, uFall, uShow; uniform vec2 uWind; uniform vec3 uBox, uColor; uniform vec2 uRange;
vec3 turn(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1. - cos(a)); }
float wrap(float v, float w) { return mod(v + w, 2. * w) - w; }
void main() {
  float f = .7 + .6 * aMore.x, t = uTime * f; vec3 b = (aSeed.xyz * 2. - 1.) * uBox; float y = mod(b.y - uCam.y + uWind.y * f, uBox.y * 2.) + .8;
  vec3 p = vec3(uCam.x + wrap(b.x - uCam.x + uWind.x * f + sin(t * .9 + aSeed.w * 40.) * .28 + sin(t * .37 + aSeed.w * 9.) * .4, uBox.x), uCam.y + y, uCam.z + wrap(b.z - uFall * f * .42 + cos(t * 1.1 + aSeed.w * 17.) * .10, uBox.z) + uView.z * y);
  vec3 axis = normalize(vec3(sin(aSeed.w * 50.), cos(aSeed.w * 31.), sin(aSeed.w * 83.) + .2)); float a = t * (1.1 + aMore.y * 1.6) + aSeed.w * 20.; vec3 q = vec3(position.x * .78, 0., position.y); q.y += position.x * position.x * .22; vec3 n = turn(vec3(0., 1., 0.), axis, a); q = turn(q, axis, a) * mix(.013, .022, aMore.z);
  gl_Position = project(p + q, 1.); vQ = position.xy; vSoft = smoothstep(1.7, .5, y); float light = .60 + .42 * abs(dot(n, normalize(vec3(.4, -.5, .75)))); vC = uColor * mix(vec3(1., .80, .86), vec3(1.), aMore.w) * light;
  vA = smoothstep(.8, 1.3, y) * smoothstep(uBox.y * 2., uBox.y * 1.5, y) * step(uRange.x, y) * step(y, uRange.y) * step(aSeed.w, uShow) * mix(1., .55, vSoft);
}
`;
export const petalFrag = /* glsl */ `
precision highp float; in vec2 vQ; in vec3 vC; in float vA, vSoft; out vec4 o;
void main() { float t = vQ.y * .5 + .5; float w = .92 * pow(sin(3.1416 * clamp(pow(t, .72) * .93 + .03, 0., 1.)), .72); float d = w - abs(vQ.x); d = min(d, (1. - t) * 3. + abs(vQ.x) * 1.1 - .10); float s = mix(.10, .55, vSoft); float a = smoothstep(0., s, d) * vA; vec3 c = vC * mix(vec3(.93, .58, .68), vec3(1.02, .96, .97), smoothstep(-.1, .7, t)); c *= .965 + .035 * smoothstep(.0, .22, abs(vQ.x)); c *= .92 + .10 * smoothstep(.6, -.6, vQ.x * vQ.y); o = vec4(c, 1.) * a; }
`;

export const grade = /* glsl */ `
uniform vec4 uGrade; uniform vec4 uFlash; // contrast, colour, brightness, corner shade
vec3 finish(vec3 c, vec2 n) { float l = dot(c, vec3(.30, .59, .11)); c = mix(vec3(l), c, uGrade.y); c = mix(c, c * c * (3. - 2. * c), uGrade.x); c *= uGrade.z; c *= 1. - uGrade.w * smoothstep(.55, 1.55, length(n * vec2(.82, 1.))); return mix(c, uFlash.rgb, uFlash.a); }
`;
export const brightFrag = /* glsl */ `
precision highp float; in vec2 vN; out vec4 o; uniform sampler2D uMap; uniform vec2 uPx; uniform float uCut;
void main() { vec2 u = vN * .5 + .5; vec3 c = (texture(uMap, u + uPx * vec2(-1., -1.)).rgb + texture(uMap, u + uPx * vec2(1., -1.)).rgb + texture(uMap, u + uPx * vec2(-1., 1.)).rgb + texture(uMap, u + uPx * vec2(1., 1.)).rgb) * .25; float l = max(c.r, max(c.g, c.b)); o = vec4(c * smoothstep(uCut, 1.05, l), 1.); }
`;
export const blurFrag = /* glsl */ `
precision highp float; in vec2 vN; out vec4 o; uniform sampler2D uMap; uniform vec2 uPx;
void main() { vec2 u = vN * .5 + .5; vec3 c = texture(uMap, u).rgb * .19; for (int i = 1; i < 6; i++) { float k = float(i) * 1.5; c += (texture(uMap, u + uPx * k).rgb + texture(uMap, u - uPx * k).rgb) * exp(-k * k * .045) * .118; } o = vec4(c, 1.); }
`;
// sunlight streaming past everything that stands in front of the sun
export const rayFrag = /* glsl */ `
precision highp float; in vec2 vN; out vec4 o; uniform sampler2D uMap; uniform vec2 uSunAt, uPx; uniform float uFirst, uReach;
void main() { vec2 u = vN * .5 + .5, d = (uSunAt - u) * uReach; vec3 s = vec3(0.); float w = 0., k = 1.; for (int i = 0; i < 18; i++) { vec2 q = u + d * float(i) / 18.; vec3 c = texture(uMap, clamp(q, 0., 1.)).rgb; if (uFirst > .5) { float l = dot(c, vec3(.35, .5, .15)); vec2 e = (q - uSunAt) * uPx; c = c * smoothstep(.55, .95, l) * exp(-dot(e, e) * 5.); } s += c * k; w += k; k *= .955; } o = vec4(s / w, 1.); }
`;
export const finalFrag = /* glsl */ `
precision highp float; in vec2 vN; out vec4 o; uniform sampler2D uMap, uGlow, uBeams; uniform float uBloom, uRays, uTime; ${grade}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() { vec2 u = vN * .5 + .5; vec3 c = texture(uMap, u).rgb + texture(uGlow, u).rgb * uBloom; if (uRays > 0.) c += texture(uBeams, u).rgb * vec3(1., .74, .46) * uRays * (1. - c * .6); c = finish(c, vN); c += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .016; o = vec4(c, 1.); }
`;

export const glassVert = /* glsl */ `
in vec3 position; out vec2 vU, vN; uniform vec4 uPlace; void main() { vU = position.xy * .5 + .5; vec2 p = mix(uPlace.xy, uPlace.zw, vec2(vU.x, 1. - vU.y)); vU.y = 1. - vU.y; vN = p; gl_Position = vec4(p, 0., 1.); }
`;
export const glassFrag = /* glsl */ `
precision highp float; in vec2 vU, vN; out vec4 o; uniform sampler2D uShape, uMap, uGlow; uniform vec2 uTexel, uScreen; uniform float uBevel, uBend, uShow, uBloom, uTime; uniform vec3 uLamp; uniform vec3 uLampColor; ${grade}
vec3 scene(vec2 u) { u = clamp(u, .002, .998); return texture(uMap, u).rgb + texture(uGlow, u).rgb * uBloom; }
vec3 soft(vec2 u, float r) { vec2 k = r / uScreen; return (scene(u + k * vec2(.9, .4)) + scene(u + k * vec2(-.4, .9)) + scene(u + k * vec2(-.9, -.4)) + scene(u + k * vec2(.4, -.9))) * .25; }
void main() {
  vec2 s = texture(uShape, vU).rg; float d = s.r; vec2 e = uTexel * 1.5; vec2 g = vec2(texture(uShape, vU + vec2(e.x, 0.)).g - texture(uShape, vU - vec2(e.x, 0.)).g, texture(uShape, vU - vec2(0., e.y)).g - texture(uShape, vU + vec2(0., e.y)).g) / 3. * uBevel; // slope of the glass, y up
  vec3 n = normalize(vec3(-g, .72)); float body = smoothstep(-.7, .7, d); vec2 u = vN * .5 + .5, side = normalize(n.xy + 1e-5); float tilt = 1. - n.z, rim = smoothstep(uBevel * .95, 0., d);
  // light bends through the rounded edge; blue bends a little more than red
  vec2 off = -n.xy * uBend / uScreen * uShow; vec3 c = vec3(scene(u + off * .90).r, scene(u + off).g, scene(u + off * 1.12).b), b = soft(u + off, 3.); c = mix(c, b, .25);
  // the polished edge mirrors the rest of the landscape, more the flatter you look at it
  vec2 far = u + n.xy * vec2(.30, .26); vec3 mirror = soft(far, 14.); float fres = .03 + .97 * pow(tilt, 2.2); c = mix(c * (1. - .34 * rim * rim), mirror * 1.18 + .03, clamp(fres * 1.05, 0., .82));
  vec3 L = normalize(vec3(uLamp.xy, .62)), H = normalize(L + vec3(0., 0., 1.)), H2 = normalize(vec3(-L.x * .8, -abs(L.y) * .7, .55) + vec3(0., 0., 1.)); vec3 air = mix(vec3(1.), uLampColor, .35);
  float spec = pow(max(dot(n, H), 0.), 120.), wide = pow(max(dot(n, H), 0.), 14.) * smoothstep(.02, .2, tilt), kick = pow(max(dot(n, H2), 0.), 34.) * smoothstep(.04, .2, tilt);
  c += air * (spec * smoothstep(.02, .12, tilt) * 1.25 + wide * .24) + mix(uLampColor, vec3(1.), .3) * kick * .42;
  float line = smoothstep(1.5 + uBevel * .05, .2, d) , lit = max(dot(side, L.xy), 0.), away = max(-dot(side, L.xy), 0.); c += air * line * (.46 + .62 * lit + .30 * away); float lum = dot(c, vec3(.3, .59, .11)); c += air * (.10 + .10 * smoothstep(.95, .05, vU.y)) * (1. - .55 * rim) * (1. - .75 * smoothstep(.55, .95, lum));
  c = finish(c, vN);
  // the soft shadow the letters throw, with the light they gather in its middle
  vec2 sh = vU + vec2(uLamp.x, -uLamp.y - .6) * uTexel * uBevel * .5; float ds = texture(uShape, sh).r; float shade = smoothstep(-uBevel * 1.9, uBevel * .6, ds); float halo = smoothstep(-uBevel * 3.4, 0., d); float dark = max(shade * .34, halo * .17) * uShow; float alpha = body * uShow; o = vec4(c * alpha, alpha + dark * (1. - alpha));
}
`;
