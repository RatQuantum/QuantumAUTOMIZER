// Turns an hour between 0 and 72 into a picture: where the sun and the moon stand, how dark it is, and how much of the
// website is built. Only position and opacity change, which phones can draw smoothly while scrolling.
export const TOTAL_HOURS = 72;

const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const settle = (x: number) => 1 - (1 - x) ** 3;

// The four steps shown beside the building, and the hour at which each one begins.
export const STEPS_BEGIN = [0, 8, 46, 66];
export const stepAt = (hour: number) => STEPS_BEGIN.filter((h) => hour >= h).length - 1;

export const paint = (scene: HTMLElement, hour: number) => {
  const width = scene.clientWidth;
  const height = scene.clientHeight;
  const h = hour % 24; // 0 is sunrise, 6 noon, 12 sunset, 18 midnight

  const dawn = h < 4 ? 1 - h / 4 : h < 9 ? 0 : clamp((h - 9) / 3);
  const night = h < 12 ? 0 : h < 15 ? (h - 12) / 3 : clamp((24 - h) / 3.5);
  scene.querySelectorAll<HTMLElement>('[data-show]').forEach((el) => {
    el.style.opacity = String(el.dataset.show === 'dawn' ? dawn : night);
  });

  const move = (name: string, x: number, y: number) => {
    const el = scene.querySelector<HTMLElement>(`[data-move="${name}"]`);
    if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  // Heights are counted from the horizon. The sun rises behind the plot and goes down on the right.
  const sun = h > 21 ? (h - 24) / 12 : h / 12;
  const sunUp = sun < 0 ? 0.1 + sun * 1.3 : 0.1 - sun * 0.32 + 0.55 * Math.sin(Math.PI * clamp(sun));
  move('sun', clamp(sun) * width * 0.44, (sun > 1.1 ? 0.5 : -sunUp) * height);
  const moon = (h - 12) / 11;
  move('moon', (moon - 0.5) * width * 0.8, (moon < 0 || moon > 1 ? 0.5 : 0.04 - 0.62 * Math.sin(Math.PI * moon)) * height);
  move('clouds', -hour * width * 0.006, 0);

  // Each part of the website has the hours in which it arrives, and some have an hour at which they leave again.
  scene.querySelectorAll<HTMLElement>('[data-from]').forEach((el) => {
    const { from, to, gone, how } = el.dataset;
    const arrived = clamp((hour - Number(from)) / (Number(to) - Number(from)));
    const here = arrived * (gone ? 1 - clamp((hour - Number(gone)) / 3) : 1);
    const left = 1 - settle(here);
    el.style.opacity = String(how === 'fade' ? here : here > 0 ? 1 : 0);
    if (how === 'drop') el.style.transform = `translate3d(0, ${-left * height * 0.85}px, 0)`;
    if (how === 'rise') el.style.transform = `translate3d(0, ${left * 104}%, 0)`;
    if (how === 'ride') el.style.transform = `translate3d(${-left * width}px, 0, 0)`;
    if (how === 'pop') el.style.transform = `scale(${1 - left})`;
    el.toggleAttribute('data-moving', arrived > 0 && arrived < 1);
  });
};
