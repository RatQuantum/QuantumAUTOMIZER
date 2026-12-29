import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { player, type Reel } from './player';

gsap.registerPlugin(ScrollTrigger);

const HOLD = 0.4; // how much of a screen one can scroll while the film rests at a stop

/** Lays a flat box of w by h onto the four corners of a glass panel (top left, top right, bottom right, bottom left). */
function lay(w: number, h: number, [x0, y0, x1, y1, x2, y2, x3, y3]: number[]) {
  const ax = x1 - x2, ay = y1 - y2, bx = x3 - x2, by = y3 - y2, cx = x0 - x1 + x2 - x3, cy = y0 - y1 + y2 - y3, k = ax * by - bx * ay;
  const g = (cx * by - bx * cy) / k, i = (ax * cy - cx * ay) / k;
  return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + i * x3) / h, (y3 - y0 + i * y3) / h, 0, i / h, 0, 0, 1, 0, x0, y0, 0, 1].map((n) => n.toFixed(6)).join()})`;
}

/** Ties the scroll to the film, the words and the plans. Returns a function that puts everything back. */
export async function journey(canvas: HTMLCanvasElement): Promise<() => void> {
  const root = document.documentElement, wide = matchMedia('(min-aspect-ratio: 6/5)');
  const box = document.querySelector('#top .view img')!, slabs = [...document.querySelectorAll<HTMLElement>('.slab')], words = [...document.querySelectorAll<HTMLElement>('.words')];
  const lenis = new Lenis({ anchors: { duration: 2.6, easing: (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2) } });
  const raf = (t: number) => lenis.raf(t * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  let leave = () => {}, gone = false;
  const enter = async () => {
    const shape = wide.matches ? 'wide' : 'tall';
    const reel = (await (wide.matches ? import('./wide.json') : import('./tall.json'))).default as unknown as Reel;
    const film = await player(canvas, box, reel, shape);
    if (gone) { film.close(); return; }

    const show = { frame: 0 }; // what the scroll asks for
    let frame = 0, moved = 0, then = 0, was = -1, way = 1, places: number[] = [], line: gsap.core.Timeline | undefined, odd = false;
    const build = () => {
      line?.scrollTrigger?.kill(); line?.kill();
      film.size();
      const H = canvas.clientHeight, top = (id: string) => document.getElementById(id)!.offsetTop, plans = document.getElementById('plans')!;
      places = reel.stops.map(([name]) => { const n = name.match(/^plan(\d)$/); return n ? plans.offsetTop + (Number(n[1]) * plans.offsetHeight) / 3 : top(name); });
      line = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { start: 0, end: 'max', scrub: true } });
      reel.stops.slice(1).forEach(([, , , sharp], i) => { // the film runs from stop to stop, and rests at each one while the finger goes on a little
        const start = i ? places[i] + HOLD * H : 0;
        line!.fromTo(show, { frame: reel.stops[i][3] }, { frame: sharp, duration: places[i + 1] - start, immediateRender: false }, start);
      });
      words.forEach((el) => {
        const i = reel.stops.findIndex(([name]) => name === el.dataset.at), y = places[i];
        if (i) line!.fromTo(el, { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 0.34 * H }, y - 0.36 * H);
        if (i < reel.stops.length - 1) line!.to(el, { opacity: 0, y: -44, duration: 0.3 * H }, y + HOLD * H * 0.8);
      });
      line.set({}, {}, ScrollTrigger.maxScroll(window));
      // every panel gets the size it has on the screen when the film rests in front of it, so its words stay sharp
      const r = box.getBoundingClientRect();
      slabs.forEach((el, i) => {
        const stop = reel.stops.find(([name]) => name === `plan${i}`) ?? reel.stops.find(([name]) => name === 'plans')!, q = reel.plans[i][stop[3]];
        const w = Math.hypot(q[2] - q[0], 0) * r.width;
        el.style.setProperty('--w', `${w}px`); el.style.width = `${w}px`; el.style.height = `${(w * 2.75) / 1.66}px`;
      });
    };
    build();

    const plans = () => {
      const r = box.getBoundingClientRect(), i = Math.floor(frame), k = frame - i;
      slabs.forEach((el, n) => {
        const p = reel.plans[n][i], q = reel.plans[n][Math.min(i + 1, reel.frames - 1)] ?? p, on = p && q ? p[8] + (q[8] - p[8]) * k : 0;
        el.style.opacity = on.toFixed(3);
        el.style.setProperty('--near', on ? ((p[9] + (q[9] - p[9]) * k) / Math.max(on, 0.01)).toFixed(3) : '0');
        el.style.pointerEvents = on > 0 && p[9] > 0.6 ? 'auto' : 'none';
        if (on > 0) el.style.transform = lay(el.offsetWidth, el.offsetHeight, p.slice(0, 8).map((c, j) => (c + (q[j] - c) * k) * (j % 2 ? r.height : r.width) + (j % 2 ? r.top : r.left)));
      });
    };
    const night = reel.stops.findIndex(([name]) => name === 'agent'); // the last two stops are both in the night
    const hour = (f: number) => { const n = reel.stops.findIndex(([, , to]) => to >= f); return ((n < 0 ? night : Math.min(n, night)) / night) * 3; };
    const tick = (seconds: number) => {
      const time = Math.min(seconds - then, 0.1) * 60; // so it feels the same on every screen, slow or fast
      then = seconds;
      if (show.frame !== was) { way = show.frame < was ? -1 : 1; was = show.frame; moved = seconds; }
      const still = seconds - moved > 0.16, stop = still ? reel.stops.findIndex(([, from, to]) => show.frame >= from - 0.5 && show.frame <= to + 0.5) : -1;
      let aim = stop >= 0 ? reel.stops[stop][3] : still ? (way < 0 ? Math.floor : Math.ceil)(show.frame) : show.frame; // at rest one whole frame, never a mix of two
      if (!still && (aim - frame) * way < 0) aim = frame; // the film never runs against the finger
      frame += (aim - frame) * (!root.classList.contains('playing') ? 1 : 1 - (stop < 0 ? 0.76 : 0.91) ** time); // the first picture is the right one at once
      if (Math.abs(aim - frame) < 0.03) frame = aim;
      odd = !odd;
      if (film.calm() && odd && frame === aim) return; // at rest, thirty pictures a second are enough
      if (film.draw(frame, frame === aim ? stop : -1, seconds, hour(frame))) { root.classList.add('playing'); plans(); words.forEach((el) => el.classList.toggle('here', Number(el.style.opacity || 1) > 0.6)); }
    };
    gsap.ticker.add(tick);

    const press = (e: PointerEvent) => {
      if ((e.target as Element).closest('a, button, dialog')) return;
      const c = canvas.getBoundingClientRect();
      film.touch((e.clientX - c.left) / c.width, (e.clientY - c.top) / c.height);
    };
    // a mouse that glides over the lake leaves small rings
    let trail = [0, 0];
    const glide = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || Math.hypot(e.clientX - trail[0], e.clientY - trail[1]) < innerWidth / 9) return;
      const c = canvas.getBoundingClientRect();
      trail = [e.clientX, e.clientY];
      film.touch((e.clientX - c.left) / c.width, (e.clientY - c.top) / c.height, 0.4);
    };
    // someone who moves with the keyboard: bring the plan or the button they reached into view
    const focus = (e: FocusEvent) => {
      const n = slabs.findIndex((el) => el.contains(e.target as Node)), box = n < 0 ? words.find((el) => el.contains(e.target as Node)) : slabs[n];
      if (box && Number(box.style.opacity || 1) < 0.9) lenis.scrollTo(places[reel.stops.findIndex(([name]) => (n < 0 ? name === box.dataset.at : name === `plan${n}` || name === 'plans'))], { duration: 1 });
    };
    let width = innerWidth, wait = 0;
    const resize = () => { if (innerWidth !== width) { width = innerWidth; clearTimeout(wait); wait = window.setTimeout(build, 200); } };
    addEventListener('pointerdown', press); addEventListener('pointermove', glide, { passive: true }); addEventListener('resize', resize); document.addEventListener('focusin', focus);
    leave = () => {
      removeEventListener('pointerdown', press); removeEventListener('pointermove', glide); removeEventListener('resize', resize); document.removeEventListener('focusin', focus);
      clearTimeout(wait); gsap.ticker.remove(tick); line?.scrollTrigger?.kill(); line?.revert(); film.close();
      slabs.forEach((el) => el.removeAttribute('style')); words.forEach((el) => el.classList.remove('here'));
    };
  };

  const turn = () => { leave(); leave = () => {}; root.classList.remove('playing'); enter().catch(() => root.classList.remove('film')); };
  const lost = (e: Event) => { e.preventDefault(); root.classList.remove('playing'); };
  await enter().catch((e) => { gsap.ticker.remove(raf); lenis.destroy(); throw e; }); // no film: normal scrolling again
  wide.addEventListener('change', turn); canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', turn);
  return () => { gone = true; wide.removeEventListener('change', turn); canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', turn); leave(); gsap.ticker.remove(raf); lenis.destroy(); root.classList.remove('playing'); };
}
