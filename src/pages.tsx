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
  parts: [title: string, body: ReactNode, wide?: ReactNode][];
}

const Shot = ({ name, w, h, alt, says }: { name: string; w: number; h: number; alt: string; says?: string }) => (
  <figure>
    <picture>
      <source type="image/avif" srcSet={`../view/${name}.avif?v=${__PICTURES__}`} />
      <img src={`../view/${name}.webp?v=${__PICTURES__}`} width={w} height={h} alt={alt} loading="lazy" decoding="async" />
    </picture>
    {says && <figcaption>{says}</figcaption>}
  </figure>
);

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
      ['What we build', <p>We write, design and build the site with you. It can be quiet, or it can move like our own front page. Visitors can connect a wallet and pay in crypto.</p>],
      ['What a visitor looks for', (
        <ul>
          <li>What the project does, in one sentence</li>
          <li>Who is behind it</li>
          <li>The contract address, linked to a block explorer</li>
          <li>Audits, linked to the full report</li>
          <li>The risks, in plain words</li>
          <li>One clear next step</li>
        </ul>
      )],
      ['What we leave out', <p>Price predictions, countdowns that start again, counters nobody can check and partners who never agreed to be named.</p>],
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
      ['What it does', <p>It lives on your website, reads your documents and answers from them. It takes enquiries and books calls, so that a person can carry on later.</p>],
      ['Where it stops', (
        <ul>
          <li>It never asks for a seed phrase or a private key</li>
          <li>It gives no advice on buying or selling</li>
          <li>If the answer is not in your documents, it says so and asks your team</li>
        </ul>
      )],
      ['When it is wrong', <p>AI can get things wrong. Read its answers in the first weeks and tell us what to correct.</p>],
      ['What we need from you', <p>Your documents, the questions you hear most often and the person who takes over when the agent stops.</p>],
    ],
  },
  {
    path: 'how-we-made-this-website',
    view: 'website',
    title: `How We Made This Website | ${NAME}`,
    description: 'Our own front page as an example: a film you play by scrolling, what is real in it, and what you can check yourself.',
    head: 'How we made this website',
    open: 'Judge us by our own front page. You can check everything we say about it.',
    parts: [
      ['One day at one lake', <p>Your scrolling plays a film from dawn to night. It has 268 pictures for phones and 222 for computers. At every stop a sharper picture takes over, and the water moves when you touch it.</p>,
        <Shot name="how-day" w={1920} h={1080} alt="The same lake and mountain in eight strips, from sunrise on the left to the moon on the right" />],
      ['What is real', (
        <>
          <p>Mount Fuji and the cherry blossoms come from two photographs. We painted the sky, and we built the gate, the letters and the water in 3D.</p>
          <div className="two">
            <Shot name="how-photo" w={720} h={1080} alt="Mount Fuji behind a lake, under the leaves of a maple tree" says="The photograph" />
            <Shot name="how-ours" w={720} h={1080} alt="The same mountain in our film, with cherry blossoms and petals on the water" says="Our picture" />
          </div>
        </>
      )],
      ['What you can check', (
        <ul>
          <li>Every word is real text, so search engines and screen readers can read it</li>
          <li>Google Lighthouse gives this page 100 of 100 for accessibility, best practices and SEO</li>
          <li>If you save data, prefer less motion or have a slow device, you get still pictures</li>
          <li>There are no cookies and there is no tracking</li>
        </ul>
      )],
      ['What yours will look like', <p>Your project gets its own place, its own words and its own look. You see the design before we build anything.</p>],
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
      ['What does it cost?', <dl className="sum">{plans.map((p) => <div key={p.name}><dt>{p.name}</dt><dd>${money(p.month)} a month, ${money(p.year)} a year</dd></div>)}</dl>],
      ['How do I pay?', <p>In USDT on the Tron network (TRC-20). Choose a plan and you see the amount and our wallet address. Pay from a wallet such as TronLink or from an exchange.</p>],
      ['Does a plan renew by itself?', <p>No. You pay for a month or a year, and you decide again when it ends.</p>],
      ['When do I get my money back?', <p>Until you have said yes to the design, you get everything back. After that you can stop at any time and only pay for the months that have begun. The details are in our <a href="../terms/">terms</a>.</p>],
      ['Can I pay in another way?', <p>Ask us. Write to <a href={emailLink()}>{EMAIL}</a> or on <a href={whatsappLink('Hello, can I pay in another way?')}>WhatsApp</a>.</p>],
      ['Will you ask for my seed phrase?', <p>No, and we never need a private key. Anyone who asks for them in our name is trying to rob you.</p>],
      ['Is that a real place?', <p>Mount Fuji and the cherry blossoms are photographs. The glass, the letters and the water are 3D. <a href="../how-we-made-this-website/">How we made it</a></p>],
    ],
  },
  {
    path: 'terms',
    view: 'evening',
    title: `Terms and Refunds | ${NAME}`,
    description: 'What you pay, when you get your money back, what is yours and what we cannot promise.',
    head: 'Terms and refunds',
    open: 'What you pay, what is yours and when your money comes back.',
    calm: true,
    parts: [
      ['First the design', <p>We begin with a design. You see it before we build anything, and we build only after your yes.</p>],
      ['Money back', (
        <>
          <p>Until you have said yes to the design, you get everything back.</p>
          <p>After that you can still stop at any time. Every month that has begun counts at the monthly price, and we send back the rest. If you stop a year of {plans[0].name} in the third month:</p>
          <dl className="sum">
            <div><dt>You paid</dt><dd>${money(plans[0].year)}</dd></div>
            <div><dt>Three months</dt><dd>− ${money(3 * plans[0].month)}</dd></div>
            <div className="total"><dt>You get back</dt><dd>${money(plans[0].year - 3 * plans[0].month)}</dd></div>
          </dl>
        </>
      )],
      ['How the money reaches you', <p>In USDT on Tron, within seven days. We ask you for the address first, because money sent back to an exchange can get lost.</p>],
      ['How long a plan runs', <p>One month or one year, from the day we start to work. We tell you that day in writing. Nothing renews by itself.</p>],
      ['What is yours', <p>The website and the texts we make for you. When you leave, we hand them over.</p>],
      ['What we cannot promise', <p>How many people will visit, what a token will be worth, or that an AI never makes a mistake.</p>],
      ['Who you deal with', (
        <>
          <p>{NAME}. Write to <a href={emailLink()}>{EMAIL}</a> or call <a href={phoneLink}>{PHONE.replace(' ', '\u00a0')}</a>.</p>
          <p>Last changed on 28 December 2026</p>
        </>
      )],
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
      ['When you ask our assistant', <p>The questions you can tap are answered on your own device. If you write your own, it goes through our hosting company to Anthropic, the maker of the AI, which may keep it for up to 30 days. We store none of it. To stop abuse, the server counts the questions from one connection for a minute. Please write nothing private there.</p>],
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
      {page.parts.map(([title, body, wide]) => <section className="part" key={title}><h2>{title}</h2><div>{body}</div>{wide}</section>)}
      {!page.calm && <div className="part last"><a className="solid" href="../#plans">See the plans</a></div>}
    </main>
    <Footer up="../" />
  </div>
);
