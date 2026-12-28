import { useState } from 'react';
import type { FormEvent } from 'react';
import { Mail, MessageCircle, X } from 'lucide-react';
import Street from './Street';
import { EMAIL, PHONE, emailLink, phoneLink, whatsappLink } from '../contact';

interface ContactProps {
  plan: string;
  onClearPlan: () => void;
}

const Contact = ({ plan, onClearPlan }: ContactProps) => {
  const [sent, setSent] = useState<{ by: string; whatsapp: string; email: string } | null>(null);

  // The site has no server, so the enquiry leaves through the visitor's own WhatsApp or email app. Both apps show us who
  // is writing, so the form does not have to ask for a number or an address.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const answer = (name: string) => String(data.get(name) ?? '').trim();
    const pressed = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;

    const lines = [`Name: ${answer('name')}`, `Business: ${answer('business')}`];
    if (plan) lines.push(`Plan: ${plan}`);
    if (answer('goal')) lines.push(`The website should: ${answer('goal')}`);
    const message = `Hi QuantumAutomize, I'd like to start my 72 hours.\n\n${lines.join('\n')}`;

    const by = pressed?.value === 'email' ? 'email' : 'whatsapp';
    const whatsapp = whatsappLink(message);
    const email = emailLink(`New website for ${answer('business')}`, message);
    if (by === 'email') window.location.href = email;
    else window.open(whatsapp, '_blank', 'noopener');
    setSent({ by, whatsapp, email });
  };

  return (
    <section id="start" className="contact">
      <div className="contact-text">
        <h2>Start your 72 hours</h2>
        <p>Tell us what you do. We reply within 2 hours and set up your <span className="whole">30-minute</span> call.</p>
        <ul>
          <li><MessageCircle aria-hidden="true" /><a href={phoneLink}>{PHONE}</a></li>
          <li><Mail aria-hidden="true" /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
        </ul>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        {plan && (
          <p className="chosen">
            <span>{plan}</span>
            <button type="button" aria-label="Remove this plan" onClick={onClearPlan}><X aria-hidden="true" /></button>
          </p>
        )}
        <label htmlFor="name">Your name</label>
        <input id="name" name="name" autoComplete="name" required pattern=".*\S.*" title="Please write your name" />
        <label htmlFor="business">Your business</label>
        <input id="business" name="business" autoComplete="organization" placeholder="Bakery, clinic, coaching…" required pattern=".*\S.*" title="Please write what you do" />
        <label htmlFor="goal">What should the website do for you? <small>(if you know already)</small></label>
        <textarea id="goal" name="goal" rows={3} placeholder="Bring in orders, answer questions, fill my calendar…" />
        <div className="form-send">
          <button type="submit" value="whatsapp" className="button"><MessageCircle aria-hidden="true" />Send on WhatsApp</button>
          <button type="submit" value="email" className="button plain"><Mail aria-hidden="true" />Send by email</button>
        </div>
        <div role="status">
          {sent && (
            <p className="sent">
              <b>One last step:</b> press send in {sent.by === 'email' ? 'your email app' : 'WhatsApp'}. Nothing opened?{' '}
              Try <a href={sent.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a> or <a href={sent.email}>email</a> again.
            </p>
          )}
        </div>
        <p className="small">Your answers stay on your phone until you press send in your own app. <a href="privacy.html">Privacy</a></p>
      </form>

      <div className="contact-street" aria-hidden="true"><div className="orb sun" /><div className="far" /><Street still /></div>
    </section>
  );
};

export default Contact;
