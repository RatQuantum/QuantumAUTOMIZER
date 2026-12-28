// Runs after the build: writes every page as finished HTML and adds what search engines and share previews need.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { facts, home, NAME, pages, paper, SITE, USDT, WALLET } from '../.server/server.js';

// One wrong letter would send money to nowhere: stop the build unless both addresses carry a correct checksum.
for (const address of [WALLET, USDT]) {
  let n = 0n;
  for (const c of address) n = n * 58n + BigInt('123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'.indexOf(c));
  const bytes = Buffer.from(n.toString(16).padStart(50, '0'), 'hex'), sha = (b) => createHash('sha256').update(b).digest();
  if (address.length !== 34 || bytes.length !== 25 || bytes[0] !== 0x41 || !sha(sha(bytes.subarray(0, 21))).subarray(0, 4).equals(bytes.subarray(21))) throw new Error(`Not a valid Tron address: ${address}`);
}

const shell = readFileSync('dist/index.html', 'utf8');
const css = shell.match(/<link rel="stylesheet"[^>]*>/)[0].replace(' crossorigin', '');
const font = (part) => readdirSync('dist/assets').find((f) => f.startsWith(part) && f.endsWith('.woff2'));
const fonts = [font('title'), font('text')];
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const head = ({ path, title, description, view, up }) => {
  const url = `${SITE}/${path ? `${path}/` : ''}`;
  return [
    `<link rel="canonical" href="${url}" />`,
    `<link rel="apple-touch-icon" href="${up}icon-180.png" />`,
    `<link rel="preload" as="image" type="image/webp" href="${up}view/${view}-tall.webp" media="(max-aspect-ratio: 95/100)" fetchpriority="high" />`,
    `<link rel="preload" as="image" type="image/webp" href="${up}view/${view}-wide.webp" media="(min-aspect-ratio: 95/100)" fetchpriority="high" />`,
    ...fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" href="${up}assets/${f}" crossorigin />`),
    `<meta property="og:type" content="website" /><meta property="og:site_name" content="${NAME}" />`,
    `<meta property="og:title" content="${escape(title)}" /><meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${url}" /><meta property="og:image" content="${SITE}/share.jpg" /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="A red gate in a still lake below Mount Fuji, with the words Be the mountain in clear glass" /><meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ');
};

// the front page
const title = shell.match(/<title>(.*?)<\/title>/)[1], description = shell.match(/name="description" content="(.*?)"/)[1];
writeFileSync('dist/index.html', shell
  .replace('<!--head-->', () => `${head({ path: '', title, description, view: 'lake', up: './' })}\n    <script type="application/ld+json">${JSON.stringify(facts).replace(/</g, '\\u003c')}</script>`)
  .replace('<div id="root"></div>', () => `<div id="root">${home()}</div>`));

// the quiet pages, without any JavaScript
const page = (p, up, body, extra) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${escape(p.title)}</title>
    <meta name="description" content="${escape(p.description)}" />
    <meta name="theme-color" content="#2f3a78" />
    <link rel="icon" type="image/svg+xml" href="${up}favicon.svg" />
    ${extra}
    ${css.replace('./assets', `${up}assets`)}
  </head>
  <body>${body}</body>
</html>
`;
for (const p of pages) {
  mkdirSync(`dist/${p.path}`, { recursive: true });
  writeFileSync(`dist/${p.path}/index.html`, page(p, '../', paper(p.path), head({ ...p, up: '../' })));
}
const lost = { title: `Page not found | ${NAME}`, description: 'This page does not exist.' };
writeFileSync('dist/404.html', page(lost, '/', '<div class="page"><main><article><h1>The path ends here</h1><p>This page does not exist, or it has moved.</p><a class="ink" href="/">Back to the beginning</a></article></main></div>', '<meta name="robots" content="noindex" />'));

writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...pages.map((p) => `${p.path}/`)].map((u) => `  <url><loc>${SITE}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
rmSync('.server', { recursive: true });
console.log(`${pages.length + 2} pages written`);
