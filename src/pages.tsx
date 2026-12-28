import type { ReactNode } from 'react';
import Footer from './components/Footer';
import View from './components/View';
import { EMAIL, emailLink, PHONE, phoneLink, whatsappLink } from './contact';
import { money, NAME, plans } from './content';

export interface Page { path: string; view: string; title: string; description: string; body: ReactNode }

const Plans = () => <a className="ink" href="../#plans">See the plans</a>;

// Pages for people, and search engines, who want to read more. They need no JavaScript.
export const pages: Page[] = [
  {
    path: 'crypto-website-design',
    view: 'steps',
    title: `Crypto Website Design for Web3 Projects | ${NAME}`,
    description: 'What a crypto website needs so that a stranger understands your project, and what we leave out.',
    body: (
      <>
        <h1>Websites for crypto projects</h1>
        <p>A crypto website has one job. Someone who has never heard of your project should understand it, check it and know what to do next.</p>
        <h2>What we build</h2>
        <p>We write, design and build the site with you. It can be quiet, or it can move like our own front page, which is a landscape you walk through by scrolling. It can connect a visitor’s wallet and take payments in crypto.</p>
        <h2>What a visitor looks for</h2>
        <ul>
          <li>One sentence that says what the project does</li>
          <li>Who is behind it</li>
          <li>The contract address, with a link to a block explorer</li>
          <li>Audits, if there are any, linked to the full report</li>
          <li>The risks, in plain words</li>
          <li>One clear next step</li>
        </ul>
        <h2>What we leave out</h2>
        <p>Price predictions, countdowns that start again, counters nobody can check, and partners who never agreed to be named. They cost you the visitors who look twice.</p>
        <h2>What we need from you</h2>
        <p>Your documents, your logo if you have one, your contract addresses and thirty minutes for a call.</p>
        <Plans />
      </>
    ),
  },
  {
    path: 'ai-agent-for-crypto',
    view: 'shrine',
    title: `AI Agent for Crypto Projects and Communities | ${NAME}`,
    description: 'An AI agent for your website that has read your documents, answers questions at any hour and knows when to fetch a person.',
    body: (
      <>
        <h1>An AI agent for your community</h1>
        <p>Your community lives in every time zone. The same questions come in at three in the morning, and your team answers them again at nine.</p>
        <h2>What it does</h2>
        <p>The agent lives on your website. We give it your documents, and it answers from them. It takes enquiries and books calls, so that a person can carry on later.</p>
        <h2>Where it stops</h2>
        <ul>
          <li>It never asks for a seed phrase or a private key</li>
          <li>It gives no advice on buying or selling</li>
          <li>When the answer is not in your documents, it says so and passes the question to your team</li>
        </ul>
        <h2>What we need from you</h2>
        <p>Your white paper or product documents, the questions you hear most often, and the name of the person who takes over when the agent stops.</p>
        <p>AI can still get things wrong, so read its answers in the first weeks and tell us what to correct.</p>
        <Plans />
      </>
    ),
  },
  {
    path: 'questions',
    view: 'lake',
    title: `Questions About Plans and Paying in USDT | ${NAME}`,
    description: 'How to pay in USDT on the Tron network, what happens after one month, and what we need from you.',
    body: (
      <>
        <h1>Questions</h1>
        <h2>What does it cost?</h2>
        <ul>{plans.map((p) => <li key={p.name}>{p.name}: ${money(p.month)} a month, or ${money(p.year)} a year</li>)}</ul>
        <h2>How do I pay?</h2>
        <p>In USDT on the Tron network, also called TRC-20. Choose a plan and you see the amount and our wallet address. You can pay from a wallet such as TronLink or straight from an exchange.</p>
        <h2>Does a plan renew by itself?</h2>
        <p>No. Nobody can take crypto out of your wallet without your approval. You pay for a month or a year, and you decide again when it ends.</p>
        <h2>Can a payment be taken back?</h2>
        <p>Not by the network. Once it is confirmed it stays where it is, so talk to us before you pay if anything is unclear.</p>
        <h2>Can I pay in another way?</h2>
        <p>Ask us. Write to <a href={emailLink()}>{EMAIL}</a> or on <a href={whatsappLink('Hello, can I pay in another way?')}>WhatsApp</a>.</p>
        <h2>Will you ask for my seed phrase?</h2>
        <p>No. This website never asks for a seed phrase or a private key. Anyone who does so in our name is trying to rob you.</p>
        <h2>Is that a real landscape?</h2>
        <p>It is a 3D scene we made for this site: the gates, the trees, the samurai and the mountain. Your browser draws the clouds, the water and the glass letters while you look at them, with the open-source library three.js.</p>
        <Plans />
      </>
    ),
  },
  {
    path: 'privacy',
    view: 'summit',
    title: `Privacy | ${NAME}`,
    description: 'What this website does and does not do with your information.',
    body: (
      <>
        <h1>Privacy</h1>
        <p>This website sets no cookies, has no tracking and no advertising, and stores nothing about you.</p>
        <h2>When you write to us</h2>
        <p>WhatsApp and Email open your own app. Nothing reaches us until you send the message there, and their privacy rules apply on the way. We use your message to answer you and to plan your project.</p>
        <h2>When you pay</h2>
        <p>The Tron network is public. Everyone can see the two wallet addresses, the amount and the time of a payment, for good.</p>
        <p>If you pay from your wallet on this page, the page asks the wallet for your address to prepare the payment. The page does not send it to us. Your wallet talks to the network through its own service.</p>
        <h2>The company that hosts this website</h2>
        <p>Like every website, this one is delivered by a hosting company. It may keep technical records, such as your IP address and the time of your visit, to run the service and keep it safe.</p>
        <h2>Your information</h2>
        <p>You can ask us at any time what we hold about you, and ask us to correct or delete it: <a href={emailLink()}>{EMAIL}</a> or <a href={phoneLink}>{PHONE}</a>.</p>
        <p>Last changed on 28 December 2026</p>
      </>
    ),
  },
];

/** The frame around such a page. */
export const Paper = ({ page }: { page: Page }) => (
  <div className="page">
    <header className={`band ${page.view}`}>
      <View name={page.view} first up="../" />
      <div className="top"><a className="brand" href="../"><img src="../favicon.svg" alt="" width={34} height={34} />{NAME}</a></div>
    </header>
    <main><article>{page.body}</article></main>
    <Footer up="../" />
  </div>
);
