import { useState } from 'react';
import { Check } from 'lucide-react';

const plans = [
  {
    name: 'Website and assistant', month: 2499, year: 24990, awning: '#d4301f', line: 'For a business that wants to be open online this week.',
    points: ['Your own website', 'AI assistant, trained on your business', 'Enquiries and bookings', 'Hosting and security', '30 days of priority support'],
  },
  {
    name: 'With your own specialist', month: 4999, year: 49990, awning: '#1f7a8c', line: 'For owners who want one person to call.',
    points: ['Everything in the first plan', 'One specialist who knows your business', 'We set everything up for you', 'A review of your results every three months'],
  },
  {
    name: 'Custom AI', month: 9999, year: 99990, awning: '#ffc93c', line: 'For work that no ready-made tool can do.',
    points: ['Everything in the second plan', 'AI tools built only for your business', 'New ideas planned and tested together'],
  },
];
const dollars = (n: number) => `$${n.toLocaleString('en-US')}`;

const Awning = ({ colour }: { colour: string }) => (
  <svg className="plan-awning" viewBox="0 0 360 58" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 40} 0h40v36a20 20 0 0 1-40 0z`} fill={i % 2 ? '#fffaf0' : colour} />)}
  </svg>
);

const Plans = ({ onChoose }: { onChoose: (plan: string) => void }) => {
  const [yearly, setYearly] = useState(false);
  return (
    <section id="plans" className="plans">
      <h2>What it costs</h2>
      <p className="lead">Every plan starts with the same 72 hours. Pay by the month, or save 17% by the year.</p>
      <div className="tabs" role="group" aria-label="How you pay">
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly</button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>Yearly</button>
      </div>
      <div className="plan-row">
        {plans.map((p) => {
          const price = `${dollars(yearly ? p.year : p.month)} / ${yearly ? 'year' : 'month'}`;
          return (
            <article key={p.name} className="plan-card">
              <Awning colour={p.awning} />
              <h3>{p.name}</h3>
              <p>{p.line}</p>
              <p className="price"><b>{dollars(yearly ? p.year : p.month)}</b> {yearly ? 'a year' : 'a month'}</p>
              <ul>{p.points.map((point) => <li key={point}><Check aria-hidden="true" />{point}</li>)}</ul>
              <a className="button" href="#start" onClick={() => onChoose(`${p.name} (${price})`)}>Choose this plan</a>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default Plans;
