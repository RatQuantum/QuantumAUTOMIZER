import { EMAIL, PHONE } from '../contact';
import { money, NAME, plans } from '../content';

// What the assistant knows. Visitors can tap the first eight questions; once the AI is switched on (README) it answers freely, from these notes and from nothing else.
export type Go = 'plans' | 'write' | 'agents' | 'websites' | 'made' | 'terms' | 'privacy';
export interface Note { ask: string; say: string; go?: Go }

const list = (a: string[]) => `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
const small = (g: string, i: number) => (i && !/^AI/.test(g) ? g[0].toLowerCase() + g.slice(1) : g);

export const first: Note[] = [
  { ask: 'What do you do?', say: 'We build websites and AI agents for crypto and Web3 projects. We write, design and build the site with you, and the agent answers your visitors from your documents.', go: 'websites' },
  { ask: 'What does it cost?', say: `${list(plans.map((p) => `${p.name} is $${money(p.month)}`))} a month. A year costs as much as ten months.`, go: 'plans' },
  { ask: 'What does the AI agent do?', say: 'It lives on your website, reads your documents and answers from them at any hour. It takes enquiries and books calls. When it does not know something, it says so and asks your team.', go: 'agents' },
  { ask: 'How does it start?', say: 'You tell us what you are building. We show you a design, and we build after your yes. We need your documents, your logo if you have one, your contract addresses and thirty minutes for a call.', go: 'write' },
  { ask: 'How do I pay?', say: 'In USDT on the Tron network (TRC-20), from a wallet such as TronLink or from an exchange. Choose a plan and you see the amount and our address.', go: 'plans' },
  { ask: 'When do I get my money back?', say: 'Until you have said yes to the design, you get everything back. After that you can stop at any time: every month that has begun counts at the monthly price, and we send back the rest.', go: 'terms' },
  { ask: 'Can I see your work?', say: 'You are looking at it. This website is our own work, and we wrote down how we made it and what you can check yourself.', go: 'made' },
  { ask: 'How long does it take?', say: 'That depends on your project, so we do not put a number here. Tell us what you are building and when you need it.', go: 'write' },
];

export const more: Note[] = [
  ...plans.map((p) => ({ ask: `What is in ${p.name}?`, say: `${list(p.gets.map(small))}. It costs $${money(p.month)} a month or $${money(p.year)} a year.` })),
  { ask: 'Which plan is right for me?', say: 'Gate if you want a website with an agent. Guide if you want one person at your side who sets everything up. Summit if you also need AI tools made only for your project.' },
  { ask: 'Is there a discount?', say: 'A year costs as much as ten months. There is no other discount.' },
  { ask: 'Can I pay by card, bank, Bitcoin or another coin?', say: 'This website takes USDT on Tron. For anything else, ask us before you pay.' },
  { ask: 'What happens after I have paid?', say: 'Send us the link to your transaction on WhatsApp or by email, so we know it was you. Then we start with your design.' },
  { ask: 'I paid the wrong amount or on the wrong network.', say: 'Write to us at once and send the link to the transaction, so we can look at it with you. The network itself cannot undo a payment.' },
  { ask: 'Does a plan renew by itself?', say: 'No. You pay for a month or a year, and you decide again when it ends.' },
  { ask: 'Can the agent be wrong?', say: 'Yes, AI can get things wrong. Read its answers in the first weeks and tell us what to correct. It gives no advice on buying or selling, and it never asks for a seed phrase.' },
  { ask: 'Does the agent work in Telegram or Discord?', say: 'It lives on your website. Ask us first if you want it somewhere else.' },
  { ask: 'Can visitors connect a wallet?', say: 'Yes, visitors can connect a wallet and pay in crypto on the sites we build. Tell us what else yours has to do.' },
  { ask: 'Which blockchains do you work with?', say: 'Tell us which chain you build on. We make the website and the agent around your project.' },
  { ask: 'Do you also do marketing, audits, smart contracts or mobile apps?', say: 'We build websites and AI agents. For anything else, ask us and we tell you whether we can do it.' },
  { ask: 'Will my site look like this one?', say: 'Your project gets its own look. It can be quiet, or it can move like this page. You see the design before we build anything.' },
  { ask: 'Is hosting included?', say: 'Hosting and security are part of every plan.' },
  { ask: 'Do you help after the launch?', say: 'Gate comes with 30 days of priority support. Guide gives you one specialist who knows your project, and a review every three months.' },
  { ask: 'Who owns the website?', say: 'The website and the texts we make for you are yours. When you leave, we hand them over.' },
  { ask: 'Why should I trust you?', say: 'Check us before you pay. We never ask for a seed phrase or a private key, you see the design before we build, and our terms say when your money comes back.' },
  { ask: 'Who is behind this?', say: `We are ${NAME}. You reach us on WhatsApp, by email and by phone, and you can ask us there who will work on your project.` },
  { ask: 'How do I reach a person?', say: `On WhatsApp, by email to ${EMAIL} or by phone on ${PHONE}.` },
  { ask: 'Do you need my seed phrase or private key?', say: 'No. Anyone who asks for them in our name is trying to rob you.' },
  { ask: 'Which languages do you work in?', say: 'We work in English. Tell us if your website needs other languages.' },
  { ask: 'Do you use cookies or track me?', say: 'This website sets no cookies and has no tracking and no advertising.' },
  { ask: 'Is the lake real?', say: 'Mount Fuji and the cherry blossoms are photographs. The glass, the letters and the water are 3D, and your scrolling plays the film.' },
];
