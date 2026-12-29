import { StrictMode } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App';
import { EMAIL, PHONE } from './contact';
import { money, NAME, plans, SITE } from './content';
import { Paper, pages } from './pages';
import { USDT, WALLET } from './pay/tron';

// Used only while the site is built: turns the pages into finished HTML, so that it can be read without JavaScript.
export { EMAIL, NAME, PHONE, SITE, USDT, WALLET, money, pages, plans };
export const PICTURES = __PICTURES__;
export const home = () => renderToString(<StrictMode><App /></StrictMode>);
export const paper = (path: string) => renderToStaticMarkup(<Paper page={pages.find((p) => p.path === path)!} />);

export const facts = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE}/#us`, name: NAME, url: `${SITE}/`, logo: `${SITE}/icon-512.png`, email: EMAIL, telephone: PHONE },
    { '@type': 'WebSite', url: `${SITE}/`, name: NAME, publisher: { '@id': `${SITE}/#us` } },
    {
      '@type': 'Service',
      name: 'Websites and AI agents for crypto projects',
      serviceType: 'Crypto website design',
      provider: { '@id': `${SITE}/#us` },
      areaServed: 'Worldwide',
      termsOfService: `${SITE}/terms/`,
      offers: plans.map((p) => ({ '@type': 'Offer', name: p.name, description: p.line, priceSpecification: { '@type': 'UnitPriceSpecification', price: p.month, priceCurrency: 'USD', unitText: 'MONTH' } })),
    },
  ],
};
