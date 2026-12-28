// Every word and every price of the website lives here.
export const NAME = 'QuantumAutomize';
export const SITE = 'https://quantumautomize.com';

// "glass" words stand in the water as real glass letters, inside the pictures. Changing them here does not redraw them.
export const top = { glass: 'Made clear', text: ['Websites and AI agents', 'for crypto and Web3 projects'] };
export const website = { title: ['Yours can', 'move like this'], text: 'We tell the story of your project in plain words and one long scroll.' };
export const agent = { glass: 'Day and night', text: ['Your AI agent answers', 'your community'] };
export const hello = { title: 'Say hello', text: 'Tell us what you are building.' };

export interface Plan {
  name: string;
  line: string;
  month: number; // in US dollars, the same number in USDT
  year: number;
  gets: string[];
}

export const plans: Plan[] = [
  {
    name: 'Gate',
    line: 'A site like this one, with an AI agent at the door',
    month: 2499,
    year: 24990,
    gets: ['A site that moves and explains', 'An AI agent that has read your documents', 'Enquiries and bookings', 'Hosting and security', '30 days of priority support'],
  },
  {
    name: 'Guide',
    line: 'Everything in Gate, and one person who walks with you',
    month: 4999,
    year: 49990,
    gets: ['Everything in Gate', 'One specialist who knows your project', 'We set everything up', 'A review every three months'],
  },
  {
    name: 'Summit',
    line: 'Everything in Guide, and AI tools made only for you',
    month: 9999,
    year: 99990,
    gets: ['Everything in Guide', 'AI tools built only for your project', 'New ideas, planned and tested together'],
  },
];

export const money = (n: number) => n.toLocaleString('en-US');
