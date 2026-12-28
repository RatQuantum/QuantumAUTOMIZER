import { ArrowLeft, Check, Copy, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { emailLink, whatsappLink } from '../contact';
import { money, type Plan } from '../content';
import Qr from './Qr';
import { PayError, proofLink, sendUsdt, wallet, WALLET, type Trouble } from './tron';

const troubles: Record<Trouble, string> = {
  refused: 'You closed the request in your wallet. Nothing was sent.',
  network: 'Your wallet is on another network. Switch it to Tron, then try again.',
  balance: 'This wallet holds less USDT than the plan costs. Nothing was sent.',
  unknown: 'Your wallet did not confirm the payment. Look at its history before you try again.',
};

/** One plan on a pane of glass: first what it holds, then how to pay. */
export default function Sheet({ plan, onClose }: { plan: Plan | null; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [yearly, setYearly] = useState(false);
  const [paying, setPaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const [proof, setProof] = useState('');

  useEffect(() => {
    const d = box.current;
    if (!d) return;
    if (plan && !d.open) { setYearly(false); setPaying(false); setCopied(false); setTrouble(null); setProof(''); d.showModal(); }
    if (!plan && d.open) d.close();
  }, [plan]);
  useEffect(() => { box.current?.scrollTo(0, 0); }, [paying]);

  const amount = plan ? (yearly ? plan.year : plan.month) : 0;
  const time = yearly ? 'one year' : 'one month';
  const message = `Hello, I paid ${money(amount)} USDT for the plan "${plan?.name}" (${time}).\nTransaction: ${proof ? proofLink(proof) : ''}`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(WALLET); } catch {
      const range = document.createRange(), node = box.current?.querySelector('.address code');
      if (node) { range.selectNodeContents(node); getSelection()?.removeAllRanges(); getSelection()?.addRange(range); document.execCommand('copy'); }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };
  const send = async () => {
    setBusy(true); setTrouble(null);
    try { setProof(await sendUsdt(amount)); } catch (e) { setTrouble(e instanceof PayError ? e.trouble : 'unknown'); }
    setBusy(false);
  };

  return (
    <dialog ref={box} className="sheet" aria-labelledby="sheet-name" onClose={onClose} onClick={(e) => { if (e.target === box.current) onClose(); }} data-lenis-prevent>
      {plan && (
        <div className="sheet-in">
          <div className="sheet-bar">
            {paying && !proof ? <button type="button" className="icon" onClick={() => { setPaying(false); setTrouble(null); }} aria-label="Back to the plan"><ArrowLeft size={22} /></button> : <span />}
            <button type="button" className="icon" onClick={onClose} aria-label="Close"><X size={22} /></button>
          </div>

          <h2 id="sheet-name">{proof ? 'Thank you' : paying ? `Pay ${money(amount)} USDT` : plan.name}</h2>

          {!paying && (
            <>
              <fieldset className="span">
                <legend>Pay for</legend>
                {[false, true].map((y) => (
                  <label key={String(y)}>
                    <input type="radio" name="span" checked={yearly === y} onChange={() => setYearly(y)} />
                    <span>{y ? 'A year' : 'A month'}</span>
                  </label>
                ))}
              </fieldset>
              <p>{plan.line}.</p>
              <p className="amount">${money(amount)}{yearly && <small>the price of ten months</small>}</p>
              <ul className="gets">{plan.gets.map((g) => <li key={g}><Check size={18} aria-hidden="true" />{g}</li>)}</ul>
              <button type="button" className="solid" onClick={() => setPaying(true)}>Pay {money(amount)} USDT</button>
              <a className="outline" href={whatsappLink(`Hello, I have a question about the plan "${plan.name}".`)} target="_blank" rel="noopener">Ask a question first</a>
            </>
          )}

          {paying && !proof && (
            <>
              <p>Send exactly <b>{money(amount)} USDT</b> on the <b>Tron</b> network (TRC-20) to this address.</p>
              <Qr text={WALLET} />
              <div className="address"><code>{WALLET.slice(0, 17)}<wbr />{WALLET.slice(17)}</code><button type="button" onClick={copy}>{copied ? <Check size={18} /> : <Copy size={18} />}{copied ? 'Copied' : 'Copy'}</button></div>
              {wallet() && <button type="button" className="solid" onClick={send} disabled={busy}>{busy ? 'Waiting for your wallet' : 'Pay from your wallet'}</button>}
              <p role="alert" className="trouble">{trouble && troubles[trouble]}</p>
              <p className="care">The network cannot undo a payment. Send only USDT, only on Tron, and check that the address ends in <code>{WALLET.slice(-5)}</code>. <a href="./terms/" target="_blank">When you get money back</a></p>
            </>
          )}

          {paying && (
            <div className="after">
              {proof ? <p>Your payment is on its way through the network. <a href={proofLink(proof)} target="_blank" rel="noopener">See the transaction</a></p> : <h3>After you have paid</h3>}
              <p>{proof ? 'Tell us it was you, so we can start.' : 'Send us the link to your transaction, so we know it was you.'}</p>
              <div className="pair">
                <a className="outline" href={whatsappLink(message)} target="_blank" rel="noopener">WhatsApp</a>
                <a className="outline" href={emailLink(`Payment for ${plan.name}`, message)}>Email</a>
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
