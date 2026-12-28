import type { ReactNode } from 'react';
import Footer from './components/Footer';
import Mark from './components/Mark';
import View from './components/View';
import { EMAIL, emailLink, PHONE, phoneLink, whatsappLink } from './contact';
import { money, NAME, plans } from './content';

export interface Page {
  path: string;
  view: string;
  title: string;
  description: string;
  head: string;
  open: string; // one sentence under the title
  calm?: boolean; // without the buttons
  parts: [string, ReactNode][];
}

// Pages for people, and search engines, who want to read more. They need no JavaScript.
export const pages: Page[] = [
  {
    path: 'crypto-website-design',
    view: 'website',
    title: `Crypto Website Design for Web3 Projects | ${NAME}`,
    description: 'What a crypto website needs so that a stranger understands your project, and what we leave out.',
    head: 'Websites for crypto projects',
    open: 'Someone who has never heard of your project should understand it, check it and know what to do next.',
    parts: [
      ['What we build', <p>We write, design and build the site with you. It can be quiet, or it can move like our own front page, a lake you cross by scrolling. Visitors can connect a wallet and pay in crypto.</p>],
      ['What a visitor looks for', (
        <ul>
          <li>One sentence that says what the project does</li>
          <li>Who is behind it</li>
          <li>The contract address, with a link to a block explorer</li>
          <li>Audits, if there are any, linked to the full report</li>
          <li>The risks, in plain words</li>
          <li>One clear next step</li>
        </ul>
      )],
      ['What we leave out', <p>Price predictions, countdowns that start again, counters nobody can check, and partners who never agreed to be named. They cost you the visitors who look twice.</p>],
      ['What we need from you', <p>Your documents, your logo if you have one, your contract addresses and thirty minutes for a call.</p>],
    ],
  },
  {
    path: 'ai-agent-for-crypto',
    view: 'hello',
    title: `AI Agent for Crypto Projects and Communities | ${NAME}`,
    description: 'An AI agent for your website that has read your documents, answers questions at any hour and knows when to fetch a person.',
    head: 'An AI agent for your community',
    open: 'The same questions come in at three in the morning, and your team answers them again at nine.',
    parts: [
      ['What it does', <p>The agent lives on your website. We give it your documents, and it answers from them. It takes enquiries and books calls, so that a person can carry on later.</p>],
      ['Where it stops', (
        <ul>
          <li>It never asks for a seed phrase or a private key</li>
          <li>It gives no advice on buying or selling</li>
          <li>When the answer is not in your documents, it says so and passes the question to your team</li>
        </ul>
      )],
      ['When it is wrong', <p>AI can get things wrong. Read its answers in the first weeks and tell us what to correct.</p>],
      ['What we need from you', <p>Your white paper or product documents, the questions you hear most often, and the name of the person who takes over when the agent stops.</p>],
    ],
  },
  {
    path: 'questions',
    view: 'evening',
    title: `Questions About Plans and Paying in USDT | ${NAME}`,
    description: 'How to pay in USDT on the Tron network, what happens after one month, and what we need from you.',
    head: 'Questions',
    open: 'What it costs, how you pay and what happens after that.',
    parts: [
      ['What does it cost?', <ul>{plans.map((p) => <li key={p.name}>{p.name}: ${money(p.month)} a month, or ${money(p.year)} a year</li>)}</ul>],
      ['How do I pay?', <p>In USDT on the Tron network, also called TRC-20. Choose a plan and you see the amount and our wallet address. You can pay from a wallet such as TronLink or straight from an exchange.</p>],
      ['Does a plan renew by itself?', <p>No. Nobody can take crypto out of your wallet without your approval. You pay for a month or a year, and you decide again when it ends.</p>],
      ['Can a payment be taken back?', <p>Not by the network. Once it is confirmed it stays where it is, so talk to us before you pay if anything is unclear.</p>],
      ['Can I pay in another way?', <p>Ask us. Write to <a href={emailLink()}>{EMAIL}</a> or on <a href={whatsappLink('Hello, can I pay in another way?')}>WhatsApp</a>.</p>],
      ['Will you ask for my seed phrase?', <p>No. This website never asks for a seed phrase or a private key. Anyone who does so in our name is trying to rob you.</p>],
      ['Is that a real place?', <p>Mount Fuji and the cherry blossoms are photographs. The glass gate, the letters, the panels and the water are 3D. We drew the whole day picture by picture, and your scrolling plays it.</p>],
    ],
  },
  {
    path: 'privacy',
    view: 'evening',
    title: `Privacy | ${NAME}`,
    description: 'What this website does and does not do with your information.',
    head: 'Privacy',
    open: 'This website sets no cookies, has no tracking and no advertising, and stores nothing about you.',
    calm: true,
    parts: [
      ['When you write to us', <p>WhatsApp and Email open your own app. Nothing reaches us until you send the message there, and their privacy rules apply on the way. We use your message to answer you and to plan your project.</p>],
      ['When you pay', (
        <>
          <p>The Tron network is public. Everyone can see the two wallet addresses, the amount and the time of a payment, for good.</p>
          <p>If you pay from your wallet on this page, the page asks the wallet for your address to prepare the payment. The page does not send it to us. Your wallet talks to the network through its own service.</p>
        </>
      )],
      ['Who hosts this website', <p>Like every website, this one is delivered by a hosting company. It may keep technical records, such as your IP address and the time of your visit, to run the service and keep it safe.</p>],
      ['Your information', (
        <>
          <p>You can ask us at any time what we hold about you, and ask us to correct or delete it: <a href={emailLink()}>{EMAIL}</a> or <a href={phoneLink}>{PHONE.replace(' ', '\u00a0')}</a>.</p>
          <p>Last changed on 28 December 2026</p>
        </>
      )],
    ],
  },
];

/** The frame around such a page. */
export const Paper = ({ page }: { page: Page }) => (
  <div className="page">
    <header className="bar"><Mark href="../" /><a className="pill" href="../#plans">See plans</a></header>
    <main>
      <div className="cover">
        <View name={page.view} first up="../" />
        <div className="open">
          <h1>{page.head}</h1>
          <p>{page.open}</p>
          {!page.calm && <a className="solid" href="../#plans">See the plans</a>}
        </div>
      </div>
      {page.parts.map(([title, body]) => <section className="part" key={title}><h2>{title}</h2><div>{body}</div></section>)}
      {!page.calm && <div className="part last"><a className="solid" href="../#plans">See the plans</a></div>}
    </main>
    <Footer up="../" />
  </div>
);
