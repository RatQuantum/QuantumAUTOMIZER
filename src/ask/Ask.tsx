import { ArrowUp, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { emailLink, whatsappLink } from '../contact';
import { first, type Go } from './answers';

interface Turn { me: boolean; text: string; go?: Go }
const API = './api/ask';
const ways: Record<Exclude<Go, 'plans' | 'write'>, [string, string]> = {
  agents: ['More about the agent', './ai-agent-for-crypto/'], websites: ['More about our websites', './crypto-website-design/'], made: ['How we made it', './how-we-made-this-website/'],
  terms: ['Read the terms', './terms/'], privacy: ['Read more', './privacy/'],
};

/** Questions and answers on a pane of glass. With the AI switched on, visitors can also write their own. */
export default function Ask({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), end = useRef<HTMLDivElement>(null);
  const [talk, setTalk] = useState<Turn[]>([]);
  const [ai, setAi] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const d = box.current!, view = window.visualViewport;
    if (!d.open) d.showModal();
    fetch(API).then((r) => r.json()).then((r) => setAi(r.ai === true)).catch(() => {});
    // on a phone the keyboard covers the lower part of the page: lift the panel above it
    const lift = () => d.style.setProperty('--keys', `${view ? Math.max(0, innerHeight - view.height - view.offsetTop) : 0}px`);
    view?.addEventListener('resize', lift);
    return () => view?.removeEventListener('resize', lift);
  }, []);
  useEffect(() => { if (talk.length) end.current?.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [talk, busy]);

  const write = async () => {
    const mine = text.trim();
    if (!mine || busy) return;
    const turns = [...talk, { me: true, text: mine }];
    setTalk(turns); setText(''); setBusy(true);
    const said: unknown = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ turns: turns.slice(-9).map(({ me, text }) => ({ me, text: text.slice(0, 600) })) }) })
      .then((r) => r.json()).then((r) => r.text).catch(() => '');
    setTalk([...turns, typeof said === 'string' && said ? { me: false, text: said } : { me: false, text: 'I cannot answer right now. A person can.', go: 'write' }]);
    setBusy(false);
  };
  const open = ai && talk.length ? [] : first.filter((n) => !talk.some((t) => t.me && t.text === n.ask));
  const last = [...talk].reverse().find((t) => t.me)?.text;

  return (
    <dialog ref={box} className="sheet ask" aria-labelledby="ask-name" onClose={onClose} onClick={(e) => { if (e.target === box.current) onClose(); }} data-lenis-prevent>
      <div className="sheet-in">
        <div className="sheet-bar"><span /><button type="button" className="icon" onClick={onClose} aria-label="Close"><X size={22} /></button></div>
        <h2 id="ask-name">Ask us</h2>
        {ai && <p>You are talking to an AI. It knows this website and nothing else, and it can be wrong.</p>}
        <div className="talk" role="log" aria-live="polite">
          {talk.map((t, i) => (
            <div key={i} className={t.me ? 'mine' : 'says'}>
              <p>{t.text}</p>
              {t.go === 'plans' && <a href="#plans" onClick={onClose}>See the plans</a>}
              {t.go === 'write' && <a href={whatsappLink(`Hello, I have a question: ${last ?? ''}`)} target="_blank" rel="noopener">Write on WhatsApp</a>}
              {t.go && t.go !== 'plans' && t.go !== 'write' && <a href={ways[t.go][1]}>{ways[t.go][0]}</a>}
            </div>
          ))}
          {busy && <div className="says wait" aria-label="Thinking"><i /><i /><i /></div>}
          <div ref={end} className="end" />
        </div>
        {open.length > 0 && <div className="tap">{open.slice(0, ai ? 4 : 8).map((n) => <button type="button" key={n.ask} disabled={busy} onClick={() => setTalk([...talk, { me: true, text: n.ask }, { me: false, text: n.say, go: n.go }])}>{n.ask}</button>)}</div>}
        {ai ? (
          <form onSubmit={(e) => { e.preventDefault(); void write(); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Your question" aria-label="Your question" enterKeyHint="send" autoComplete="off" />
            <button type="submit" aria-label="Send" disabled={busy || !text.trim()}><ArrowUp size={22} /></button>
          </form>
        ) : (
          <div className="after">
            <p>Something else? Ask a person.</p>
            <div className="pair"><a className="outline" href={whatsappLink('Hello, I have a question: ')} target="_blank" rel="noopener">WhatsApp</a><a className="outline" href={emailLink('A question')}>Email</a></div>
          </div>
        )}
      </div>
    </dialog>
  );
}
