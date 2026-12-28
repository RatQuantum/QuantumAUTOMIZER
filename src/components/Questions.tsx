import { emailLink, whatsappLink } from '../contact';

const questions = [
  { q: 'What do you need from me?', a: 'A 30-minute call, your logo and photos if you have them, and the facts your customers ask for, such as prices and opening hours.' },
  { q: 'What happens if you miss the 72 hours?', a: 'You get your money back. No questions asked.' },
  { q: 'What does the assistant do all day?', a: 'It answers questions about your business, takes bookings and collects the contact details of people who are interested.' },
  { q: 'Can I run the website myself afterwards?', a: 'Yes. The handover includes training on how to manage everything, and you have 30 days of priority support.' },
  { q: 'Who is it made for?', a: 'Small businesses, coaches, consultants, creators and people who sell courses.' },
];

const Questions = () => (
  <section id="questions" className="questions">
    <div>
      <h2>Questions people ask first</h2>
      <p>Something else on your mind? <a href={whatsappLink('Hi QuantumAutomize, I have a question: ')} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a> or <a href={emailLink('A question', '')}>by email</a>.</p>
    </div>
    <div>
      {questions.map(({ q, a }, i) => (
        <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>
      ))}
    </div>
  </section>
);

export default Questions;
