# QuantumAutomize

A website that is one day at one lake. Scrolling plays a film from dawn to night, with real text on top of it.

## Change something

| What | Where |
| --- | --- |
| Words, plan names, prices | `src/content.ts` |
| Wallet address for payments | `src/pay/tron.ts` (the build stops if the address has a typo) |
| WhatsApp number and email | `src/contact.ts` |
| Reading pages: crypto websites, AI agents, questions, privacy | `src/pages.tsx` |
| Colours and sizes | `src/index.css` |
| MADE CLEAR and DAY AND NIGHT | They are glass inside the pictures and need a new drawing: `film/README.md` |

## See it on your own computer

```
npm install
npm run dev
```

`npm run build` writes the finished website into the folder `dist`.

## Put it online for free with Cloudflare Pages

1. Sign in at dash.cloudflare.com and open **Workers & Pages**.
2. Choose **Create application**, then **Pages**, then import an existing Git repository.
3. Pick this repository and the branch you want to show.
4. Build command: `npm run build`. Build output directory: `dist`.
5. Save and deploy. Afterwards add your own address under **Custom domains**.

Every later change on that branch goes online by itself.

## How it is made

- The film: 268 pictures for phones and 222 for computers, drawn in 3D with Blender. It loads in small steps, from coarse to fine.
- At every stop a sharper picture takes over and the lake comes alive (`src/film/player.ts`).
- Visitors who prefer less motion, save data or use an older browser get still pictures and the same words.
- Payments go straight from the visitor to the wallet in `src/pay/tron.ts`. This website never sees or stores a key.

## Thanks to

[GSAP](https://gsap.com), [Lenis](https://github.com/darkroomengineering/lenis), [React](https://react.dev), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com), [Lucide](https://lucide.dev), [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), [Blender](https://www.blender.org) and the font [Unbounded](https://github.com/googlefonts/unbounded) (Open Font License). Mount Fuji and the cherry blossoms are photographs from [Unsplash](https://unsplash.com/license).
