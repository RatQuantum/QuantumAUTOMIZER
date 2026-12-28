// Every word and every price of the website lives here.
export const NAME = 'QuantumAutomize';
export const SITE = 'https://quantumautomize.com';

export interface PlaceText {
  id: string;
  view: 'lake' | 'steps' | 'shrine' | 'summit';
  title: string[]; // one entry per line on a phone
  text: string;
  hint?: string;
}

export const places: PlaceText[] = [
  {
    id: 'top',
    view: 'lake',
    title: ['Be the', 'mountain'],
    text: 'Crypto is loud. We build websites and AI agents for Web3 projects that plan to stay.',
    hint: 'Scroll to walk. Touch the water.',
  },
  {
    id: 'website',
    view: 'steps',
    title: ['Show', 'the way'],
    text: 'A website that explains your project in plain words. It can move like this one.',
  },
  {
    id: 'agent',
    view: 'shrine',
    title: ['The light', 'stays on'],
    text: 'An AI agent that has read your documents and answers your community, day and night.',
  },
];

export const summit = {
  title: ['Choose', 'your path'],
  note: 'Pay in USDT, straight to our wallet. Or talk to us first.',
};

export const hello = { title: ['Say hello'], text: 'Tell us what you are building.' };

export interface Plan {
  name: string;
  month: number; // in US dollars, the same number in USDT
  year: number;
  gets: string[];
}

export const plans: Plan[] = [
  {
    name: 'Website and AI agent',
    month: 2499,
    year: 24990,
    gets: ['Your own website', 'An AI agent trained on your documents', 'Enquiries and bookings', 'Hosting and security', '30 days of priority support'],
  },
  {
    name: 'With your own specialist',
    month: 4999,
    year: 49990,
    gets: ['Everything in the first plan', 'One specialist who works with you', 'We set everything up', 'A review every three months'],
  },
  {
    name: 'Custom AI',
    month: 9999,
    year: 99990,
    gets: ['Everything in the second plan', 'AI tools built only for your project', 'New ideas, planned and tested together'],
  },
];

export const money = (n: number) => n.toLocaleString('en-US');
