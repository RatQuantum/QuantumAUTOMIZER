import { useEffect, useRef, useState } from 'react';

// Example questions and answers. They show what an assistant does; a real one knows the owner's own prices and hours.
const shops = [
  {
    id: 'bakery', name: 'A bakery', chats: [
      { ask: 'Can I get an eggless cake by Saturday?', answer: 'Yes, every cake comes in an eggless version. Order by Thursday evening and it is ready on Saturday from 10 am. What size would you like?', time: '2:14 am', note: 'Eggless cake for Saturday' },
      { ask: 'Are you open on Sunday?', answer: 'Yes, from 9 am to 1 pm. You can also order here now and pick it up on the way.', time: '5:40 am', note: 'Asked about Sunday, may order' },
      { ask: 'How much is a 1 kg chocolate cake?', answer: 'It is $28, and $2 more for the eggless version. Shall I put one aside for you?', time: '6:05 am', note: 'Wants a 1 kg chocolate cake' },
    ],
  },
  {
    id: 'coach', name: 'A coach', chats: [
      { ask: 'Do you have time tomorrow evening?', answer: 'Yes, 6 pm and 7:30 pm are free. Which one suits you?', time: '1:32 am', note: 'Call tomorrow at 6 pm' },
      { ask: 'How much is one session?', answer: 'The first 30 minutes are free. After that, one hour is $80. Would you like to pick a time?', time: '4:18 am', note: 'Asked for prices, wants a first call' },
      { ask: 'Do you work with beginners?', answer: 'Yes, many people start from zero. The first call is there to find out what you need. Shall I book it?', time: '6:22 am', note: 'Beginner, interested in a first call' },
    ],
  },
  {
    id: 'course', name: 'An online course', chats: [
      { ask: 'I paid but I can’t log in', answer: 'Sorry about that. I can send a fresh login link to the address you signed up with. Shall I do that?', time: '3:07 am', note: 'Login problem, new link offered' },
      { ask: 'Is it right for a beginner?', answer: 'Yes, it starts with the basics, and you can watch the first lesson for free. Do you want the link?', time: '4:51 am', note: 'Beginner, wants the free lesson' },
      { ask: 'Do I get a certificate?', answer: 'Yes, after the last project. You can download it from your account.', time: '6:48 am', note: 'Asked about the certificate' },
    ],
  },
];

const Assistant = () => {
  const [shop, setShop] = useState(shops[0]);
  const [asked, setAsked] = useState([0]);
  const [typing, setTyping] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' }); }, [asked, typing, shop]);

  const choose = (next: (typeof shops)[number]) => {
    window.clearTimeout(timer.current);
    setTyping(false);
    setShop(next);
    setAsked([0]);
  };
  const ask = (i: number) => {
    if (typing) return;
    setAsked([...asked, i]);
    setTyping(true);
    timer.current = window.setTimeout(() => setTyping(false), 900);
  };
  const open = shop.chats.map((_, i) => i).filter((i) => !asked.includes(i));

  return (
    <section id="assistant" className="night">
      <div className="night-text">
        <h2>It’s 2:14 am and someone has a question</h2>
        <p>You are asleep and the shutter is down. The assistant on your website answers, takes the booking and keeps the details for you.</p>

        <div className="tabs" role="group" aria-label="Choose an example business">
          {shops.map((s) => (
            <button type="button" key={s.id} aria-pressed={s === shop} onClick={() => choose(s)}>{s.name}</button>
          ))}
        </div>
      </div>

      <div className="shutter">
        <div className="closed" aria-hidden="true">Closed</div>
        <div className="chat">
          <div className="chat-log" ref={log} role="log" aria-label="Example conversation" tabIndex={0}>
            {asked.map((i, n) => (
              <div key={`${shop.id}${i}`} className="pair">
                <p className="them">{shop.chats[i].ask}</p>
                {typing && n === asked.length - 1
                  ? <p className="us dots" aria-label="The assistant is writing"><i /><i /><i /></p>
                  : <p className="us">{shop.chats[i].answer}</p>}
              </div>
            ))}
          </div>
          <div className="chat-ask">
            {open.length > 0 ? (
              <>
                <span>Ask something else:</span>
                {open.map((i) => <button type="button" key={i} disabled={typing} onClick={() => ask(i)}>{shop.chats[i].ask}</button>)}
              </>
            ) : <span>That was three customers before breakfast.</span>}
          </div>
          <p className="small">Example chat. Yours will know your own prices, hours and answers.</p>
        </div>
      </div>

      <div className="note">
        <h3>Your morning note</h3>
        <ul>
          {asked.map((i, n) => (typing && n === asked.length - 1 ? null : <li key={i}><time>{shop.chats[i].time}</time>{shop.chats[i].note}</li>))}
        </ul>
      </div>
    </section>
  );
};

export default Assistant;
