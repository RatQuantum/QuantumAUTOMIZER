import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import Footer from './components/Footer';
import Header from './components/Header';
import View from './components/View';
import { emailLink, whatsappLink } from './contact';
import { agent, hello, money, plans, top, website, type Plan } from './content';
import Sheet from './pay/Sheet';

const Lines = ({ of }: { of: string[] }) => <>{of.map((l) => <span className="row" key={l}>{l} </span>)}</>;

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [Ask, setAsk] = useState<ComponentType<{ onClose: () => void }> | null>(null);
  const ask = () => import('./ask/Ask').then((m) => setAsk(() => m.default), () => location.assign(whatsappLink('Hello, I have a question: '))); // no connection to our server: a person answers

  // The page is complete without this. The film comes on top of it, and if anything goes wrong the still pictures stay.
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('film')) return;
    let stop = () => {}, gone = false;
    import('./film/journey')
      .then((m) => (gone ? undefined : m.journey(canvas.current!)))
      .then((s) => { if (s) { if (gone) s(); else stop = s; } })
      .catch(() => root.classList.remove('film'));
    return () => { gone = true; stop(); };
  }, []);

  return (
    <>
      <a className="skip" href="#plans">Go to the plans</a>
      <canvas ref={canvas} className="lake" aria-hidden="true" />
      <Header />
      <main>
        <section id="top" className="scene">
          <View name="top" first alt="Mount Fuji at dawn behind a shrine gate of clear glass, with the words Made clear standing in the lake" />
          <div className="words" data-at="top">
            <h1><span className="hidden-words">{top.glass}. </span><Lines of={top.text} /></h1>
            <ChevronDown className="more" size={22} aria-hidden="true" />
          </div>
        </section>

        <section id="website" className="scene">
          <View name="website" />
          <div className="words" data-at="website">
            <h2 className="big"><Lines of={website.title} /></h2>
            <p>{website.text}</p>
            <a className="outline" href="./how-we-made-this-website/">{website.more}</a>
          </div>
        </section>

        <section id="plans" className="scene">
          <View name="evening" />
          <h2 className="hidden-words">Plans and prices</h2>
          <ul className="slabs">
            {plans.map((p) => (
              <li key={p.name} className="slab">
                <h3>{p.name}</h3>
                <p className="line">{p.line}</p>
                <p className="price">${money(p.month)} <small>a month</small></p>
                <button type="button" className="solid" onClick={() => setPlan(p)} aria-haspopup="dialog" aria-label={`Pay in USDT: ${p.name}`}>Pay in USDT</button>
              </li>
            ))}
          </ul>
        </section>

        <section id="agent" className="scene">
          <View name="agent" alt="The lake at night under a full moon, with the words Day and night glowing in the water" />
          <div className="words" data-at="agent">
            <h2><span className="hidden-words">{agent.glass}. </span><Lines of={agent.text} /></h2>
            <button type="button" className="outline" onClick={ask} aria-haspopup="dialog">{agent.ask}</button>
          </div>
        </section>

        <section id="hello" className="scene">
          <View name="hello" />
          <div className="hello">
            <h2 className="big">{hello.title}</h2>
            <p>{hello.text}</p>
            <p className="ways">
              <a className="solid" href={whatsappLink('Hello, I am building ')} target="_blank" rel="noopener">WhatsApp</a>
              <a className="outline" href={emailLink('What we are building')}>Email</a>
            </p>
            <Footer />
          </div>
        </section>
      </main>
      <Sheet plan={plan} onClose={() => setPlan(null)} />
      {Ask && <Ask onClose={() => setAsk(null)} />}
    </>
  );
}
