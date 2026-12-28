import { CalendarCheck, Globe, Inbox, LifeBuoy, MessageCircle, ShieldCheck } from 'lucide-react';

const included = [
  { icon: Globe, title: 'Your own website', text: 'Designed around your name, colours and words. Easy to use on every phone.' },
  { icon: MessageCircle, title: 'An AI assistant', text: 'Learns your business and answers customers at any hour.' },
  { icon: Inbox, title: 'Enquiries you can use', text: 'Who asked, what they want and how to reach them, collected for you.' },
  { icon: CalendarCheck, title: 'Bookings', text: 'Customers pick a time themselves, even when you are closed.' },
  { icon: ShieldCheck, title: 'Hosting and security', text: 'Fast, secure hosting is part of the package.' },
  { icon: LifeBuoy, title: '30 days of help', text: 'Priority support after launch, and training so you can run it yourself.' },
];

const Included = () => (
  <section id="included" className="included">
    <h2>All of this is included</h2>
    <ul className="signs">
      {included.map(({ icon: Icon, title, text }) => (
        <li key={title}>
          <Icon aria-hidden="true" />
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ul>
  </section>
);

export const Promise72 = () => (
  <section className="promise">
    <p className="big">72 hours</p>
    <div>
      <h2>Or your money back</h2>
      <p>If your complete website is not delivered within 72 hours, you get your money back. No questions asked.</p>
    </div>
  </section>
);

export default Included;
