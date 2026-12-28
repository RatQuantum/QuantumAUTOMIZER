import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Footer from './components/Footer';
import Header from './components/Header';
import Title from './components/Title';
import View from './components/View';
import { emailLink, whatsappLink } from './contact';
import { hello, money, places, plans, summit, type Plan } from './content';
import Sheet from './pay/Sheet';

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [plan, setPlan] = useState<Plan | null>(null);

  // The page is complete without this. The living landscape comes once the browser has nothing more urgent to do.
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('walk')) return;
    let stop = () => {}, gone = false;
    const wake = () => import('./journey').then((m) => (gone ? undefined : m.journey(canvas.current!))).then((s) => { if (s) { if (gone) s(); else stop = s; } }).catch(() => root.classList.remove('walk', 'live'));
    const timer = window.setTimeout(wake, 250);
    return () => { gone = true; clearTimeout(timer); stop(); };
  }, []);

  return (
    <>
      <a className="skip" href="#plans">Go to the plans</a>
      <canvas ref={canvas} className="world" aria-hidden="true" />
      <Header />
      <main>
        {places.map((p, i) => (
          <section key={p.id} id={p.id} className={`place ${p.view}`} data-place={i}>
            <div className="stage">
              <View name={p.view} first={i === 0} />
              <Title as={i ? 'h2' : 'h1'} lines={p.title} />
              <div className="words">
                <p>{p.text}</p>
                {p.hint && <p className="hint">{p.hint}</p>}
              </div>
            </div>
          </section>
        ))}

        <section id="plans" className="summit" data-place={places.length}>
          <View name="summit" />
          <div className="look"><Title lines={summit.title} /></div>
          <ul className="strips">
            {plans.map((p) => (
              <li key={p.name}>
                <button type="button" onClick={() => setPlan(p)} aria-haspopup="dialog">
                  <span className="name">{p.name}</span>
                  <span className="price">${money(p.month)} <small>a month</small></span>
                  <ArrowRight size={22} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <p className="note">{summit.note}</p>
          <div id="hello" className="hello">
            <Title lines={hello.title} />
            <div className="words">
              <p>{hello.text}</p>
              <p className="ways">
                <a href={whatsappLink('Hello, I am building ')} target="_blank" rel="noopener">WhatsApp</a>
                <a href={emailLink('What we are building')}>Email</a>
              </p>
            </div>
            <Footer />
          </div>
        </section>
      </main>
      <Sheet plan={plan} onClose={() => setPlan(null)} />
    </>
  );
}
