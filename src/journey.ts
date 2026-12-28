import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { World, type Title } from './scene/world';
import { bell, drop } from './sound';

const ease = (a: number, b: number, v: number) => { const t = Math.min(Math.max((v - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };

/** Ties the page to the landscape: scrolling is walking. Returns a function that ends it. */
export async function journey(canvas: HTMLCanvasElement): Promise<() => void> {
  gsap.registerPlugin(ScrollTrigger);
  const root = document.documentElement, parts = [...document.querySelectorAll<HTMLElement>('[data-place]')], last = parts.length - 1;
  await document.fonts.load('400 40px "Summit Title"', 'BE THE MOUNTAIN');

  const world = new World(canvas), state = { pos: 0 }, words = parts.map((s) => s.querySelector<HTMLElement>('.words')), titles = [...document.querySelectorAll<HTMLElement>('.title')];
  const glass: Title[] = titles.map((el) => ({ el, shot: Number(el.closest<HTMLElement>('[data-place]')!.dataset.place), show: 0, pad: 0, bevel: 0 }));
  world.titles = glass;
  if (import.meta.env.DEV) (window as unknown as { world: World }).world = world;

  // ---------- scrolling: Lenis smooths it, GSAP tells how far along every place the visitor is
  const lenis = new Lenis({ lerp: 0.1, anchors: { duration: 2.4 }, autoRaf: false });
  const beat = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(beat); gsap.ticker.lagSmoothing(0);
  const walk = gsap.quickTo(state, 'pos', { duration: 0.65, ease: 'power3' });
  const where = parts.map(() => 0);
  const triggers = parts.map((trigger, i) => ScrollTrigger.create({
    trigger, start: 'top top', end: i === last ? 'bottom bottom' : 'bottom top',
    onUpdate: (s) => { where[i] = s.progress; walk(where.reduce((a, b) => a + b, 0)); }, onRefresh: (s) => { where[i] = s.progress; },
  }));
  lenis.on('scroll', (l: Lenis) => { ScrollTrigger.update(); if (Math.abs(l.velocity) > 8) world.blow(l.velocity * 0.0011); });
  state.pos = where.reduce((a, b) => a + b, 0);

  // ---------- what shows when
  let heard = Math.round(state.pos);
  const show = () => {
    const pos = state.pos; world.pos = pos; world.light = ease(2.05, 2.5, pos);
    glass.forEach((t) => {
      const p = pos - t.shot, k = t.shot === last ? 0 : t.shot === 0 ? 1 - ease(0.2, 0.42, p) : ease(0.0, 0.1, p) * (1 - ease(0.42, 0.62, p));
      if (t.shot < last) { t.show = k; const w = words[t.shot]; if (w) { w.style.opacity = k.toFixed(3); w.style.visibility = k < 0.01 ? 'hidden' : ''; } }
      else { const b = t.el.getBoundingClientRect(), h = innerHeight; t.show = ease(h * 1.02, h * 0.78, b.top) * ease(-b.height, 0, b.top) * ease(last + 0.015, last + 0.09, pos); }
    });
    const near = Math.floor(pos + 0.02); if (near !== heard) { heard = near; bell(); }
  };
  gsap.ticker.add(show);

  // ---------- the visitor's hand
  const off = new AbortController(), listen = { passive: true, signal: off.signal } as const; let down: { x: number; y: number; t: number } | null = null, was = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { world.point(e.clientX, e.clientY, e.clientX - was.x, e.clientY - was.y); was = { x: e.clientX, y: e.clientY }; }, listen);
  addEventListener('pointerdown', (e) => { was = { x: e.clientX, y: e.clientY }; down = { ...was, t: e.timeStamp }; }, listen);
  addEventListener('pointerup', (e) => {
    const tap = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 && e.timeStamp - down.t < 500; down = null; if (e.pointerType !== 'mouse') world.rest();
    if (tap && !(e.target as Element).closest('a, button, dialog, label') && world.touch(e.clientX, e.clientY) === 'water') drop();
  }, listen);
  document.addEventListener('pointerleave', () => world.rest(), listen);
  let later = 0; addEventListener('resize', () => { clearTimeout(later); later = window.setTimeout(() => world.resize(), 160); }, listen);
  // while the payment sheet is open, the page behind it rests
  const sheet = document.querySelector('dialog'), watch = new MutationObserver(() => (sheet?.open ? lenis.stop() : lenis.start())); if (sheet) watch.observe(sheet, { attributes: true, attributeFilter: ['open'] });

  const stop = () => { off.abort(); watch.disconnect(); triggers.forEach((t) => t.kill()); gsap.ticker.remove(beat); gsap.ticker.remove(show); lenis.destroy(); world.stop(); root.classList.remove('live', 'walk'); words.forEach((w) => w?.removeAttribute('style')); };
  // too slow, or the 3D is lost: the page goes on with its still pictures, at the same place
  world.onSlow = () => {
    const i = Math.min(Math.floor(state.pos), last), past = i === last ? scrollY - parts[i].offsetTop - innerHeight / 2 : 0;
    stop(); scrollTo({ top: parts[i].offsetTop + Math.max(past, 0), behavior: 'instant' });
  };
  world.onReady = () => root.classList.add('live');
  show(); world.start();
  return stop;
}
