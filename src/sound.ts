// Wind, water and a temple bell, made on the spot. Silent until the visitor asks for sound.
let ctx: AudioContext | null = null;
let out: GainNode;
let on = false;

const hush = (seconds: number, ac: AudioContext) => {
  const b = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate), d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { last = last * 0.96 + (Math.random() * 2 - 1) * 0.04; d[i] = last * 6; }
  // join the end to the beginning, so that the loop has no click
  const n = ac.sampleRate;
  for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * Math.sqrt(k) + d[d.length - n + i] * Math.sqrt(1 - k); }
  return b;
};

const start = () => {
  ctx = new AudioContext();
  out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);
  const noise = hush(9, ctx);
  // two layers of air that swell slowly and never together
  for (const [tone, loud, pace] of [[380, 0.34, 0.047], [900, 0.1, 0.083]]) {
    const wind = ctx.createBufferSource(), band = ctx.createBiquadFilter(), gain = ctx.createGain(), swell = ctx.createOscillator(), depth = ctx.createGain();
    wind.buffer = noise; wind.loop = true; wind.loopEnd = 8; band.type = 'lowpass'; band.frequency.value = tone; gain.gain.value = loud;
    swell.frequency.value = pace; depth.gain.value = loud * 0.6;
    swell.connect(depth).connect(gain.gain); wind.connect(band).connect(gain).connect(out); wind.start(0, Math.random() * 6); swell.start();
  }
};

/** Turns the sound on or off and says which it is now. */
export const toggle = () => {
  on = !on;
  if (on && !ctx) start();
  if (ctx) { void ctx.resume(); out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, on ? 0.9 : 0.25); }
  if (on) setTimeout(() => bell(0.7), 500);
  return on;
};

const ring = (hz: number, loud: number, seconds: number, at = 0) => {
  if (!ctx) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  o.connect(g).connect(out); o.start(t); o.stop(t + seconds + 0.1);
};

/** A large bronze bell. Pairs of tones that almost agree give it its slow, living beat. */
export const bell = (loud = 1) => {
  if (!on) return;
  for (const [part, share, seconds] of [[1, 0.34, 9], [1.004, 0.3, 9], [2.01, 0.18, 6], [2.44, 0.12, 4.4], [3.03, 0.08, 3], [4.12, 0.05, 1.8], [5.4, 0.035, 1]]) ring(104 * part, share * loud * 0.8, seconds);
};

/** A drop falling into still water. */
export const drop = () => {
  if (!on || !ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), hz = 620 + Math.random() * 260;
  o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * 1.9, t + 0.09); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
  o.connect(g).connect(out); o.start(t); o.stop(t + 0.3);
};
