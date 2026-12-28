import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import Street from './Street';
import SampleSite, { Customer } from './SampleSite';
import { TOTAL_HOURS, paint, stepAt } from '../hours';

const steps = [
  { when: 'Day 1', title: 'We talk for 30 minutes', text: 'You tell us about your business, your customers and what the website has to do for you.' },
  { when: 'Days 1 and 2', title: 'Your website goes up', text: 'Your name, your colours, your photos and your words, laid out for phones first.' },
  { when: 'Days 2 and 3', title: 'Your assistant is trained', text: 'It learns your prices, opening hours, bookings and the questions people always ask.' },
  { when: 'Third sunrise', title: 'You open', text: 'The site goes live and we show you how to run it. Then come 30 days of priority support.' },
];

// People who ask their phone for less motion, and very flat screens, get the finished picture instead of the scroll story.
const STILL = '(prefers-reduced-motion: reduce), (max-height: 520px)';

const Opening = () => {
  const story = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(-1); // -1 while the headline is still on screen

  useEffect(() => {
    const query = window.matchMedia(STILL);
    let frame = 0;
    let shown = -1;

    const target = () => {
      const view = window.innerHeight;
      const scrolled = -story.current!.getBoundingClientRect().top - view * 0.55;
      const length = story.current!.offsetHeight - view * 1.95;
      return Math.min(TOTAL_HOURS, Math.max(0, (scrolled / length) * TOTAL_HOURS));
    };
    const show = (hour: number) => {
      shown = hour;
      paint(scene.current!, hour);
      if (clock.current) clock.current.textContent = String(Math.round(hour));
      setStep(hour > 0.2 ? stepAt(hour) : -1);
    };
    // The picture follows the scroll with a little delay, so the steps of a mouse wheel look like one movement.
    const follow = () => {
      const left = target() - shown;
      show(Math.abs(left) < 0.05 ? target() : shown + left * 0.2);
      frame = Math.abs(target() - shown) > 0.01 ? requestAnimationFrame(follow) : 0;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(follow); };
    const start = () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (query.matches) return show(TOTAL_HOURS);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
      show(target());
    };
    const onResize = () => show(target());

    start();
    query.addEventListener('change', start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      query.removeEventListener('change', start);
    };
  }, []);

  // Plays the 72 hours by scrolling through them slowly. Any touch, wheel or key hands the page back to the visitor.
  const play = () => {
    const section = story.current!;
    if (window.matchMedia(STILL).matches) return document.getElementById('steps')!.scrollIntoView();
    const from = window.scrollY;
    const to = section.offsetTop + section.offsetHeight - window.innerHeight * 1.2;
    const begin = performance.now();
    let stopped = false;
    const stop = () => { stopped = true; };
    const hands = ['pointerdown', 'wheel', 'keydown'] as const;
    hands.forEach((name) => window.addEventListener(name, stop, { once: true, passive: true }));
    const tick = (now: number) => {
      const part = Math.min(1, (now - begin) / 13000);
      if (!stopped) window.scrollTo({ top: from + (to - from) * part, behavior: 'instant' });
      if (!stopped && part < 1) requestAnimationFrame(tick);
      else hands.forEach((name) => window.removeEventListener(name, stop));
    };
    requestAnimationFrame(tick);
  };

  return (
    <section id="top" className="opening" ref={story}>
      <div className="hero">
        <h1>Your website, live in three sunrises</h1>
        <p>
          We build it in 72 hours, with an AI assistant that answers your customers day and night.
          Miss the deadline and you get your money back.
        </p>
        <div className="hero-actions">
          <a className="button" href="#start">Start my 72 hours</a>
          <button type="button" className="quiet" onClick={play}>Watch it being built <ArrowDown aria-hidden="true" /></button>
        </div>
      </div>

      <div className="stage">
        <div className="scene" ref={scene} aria-hidden="true">
          <div className="sky sky-day" />
          <div className="sky sky-dawn" data-show="dawn" />
          <div className="sky sky-night" data-show="night" style={{ opacity: 0 }} />
          <div className="orb sun" data-move="sun" />
          <div className="orb moon" data-move="moon" />
          <div className="clouds" data-move="clouds"><i /><i /><i /><i /></div>
          <div className="far" />
          <Street />
          <div className="board" data-from="-2" data-to="-1" data-gone="4" data-how="rise"><b>Your website</b> opens here</div>
          <SampleSite />
          <div className="ground" />
          <div className="ground ground-night" data-show="night" style={{ opacity: 0 }} />
          <Customer />
        </div>

        <div id="steps" className="steps" data-on={step >= 0 || undefined}>
          <p className="clock">Hour <span ref={clock}>0</span> of 72</p>
          <h2 className="sr-only">How the 72 hours work</h2>
          <ol>
            {steps.map((s, i) => (
              <li key={s.title} data-now={i === Math.max(step, 0) || undefined}>
                <span className="when">{s.when}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Opening;
