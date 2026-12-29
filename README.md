# QuantumAutomize

A website that is one day at one lake. Scrolling plays a film from dawn to night, with real text on top of it.

## Change something

| What | Where |
| --- | --- |
| Words, plan names, prices | `src/content.ts` |
| Wallet address for payments | `src/pay/tron.ts` (the build stops if the address has a typo) |
| WhatsApp number and email | `src/contact.ts` |
| Reading pages: crypto websites, AI agents, how we made it, questions, terms, privacy | `src/pages.tsx` |
| What the assistant knows and says | `src/ask/answers.ts` |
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

## Switch the assistant's AI on

Without a key the assistant shows its eight questions with our own answers, and sends everything else to WhatsApp and email. With a key, visitors can also write their own questions, and Claude answers from `src/ask/answers.ts` and from nothing else.

1. Make a key at platform.claude.com and set a monthly spending limit there first. Anyone can write to the assistant, so this limit is what protects you.
2. In Cloudflare, open the project, then **Settings**, then **Variables and Secrets**.
3. Add `ANTHROPIC_API_KEY` with your key and choose **Encrypt**. Type the key only there, never into this repository or a chat.
4. Add `AGENT_MODEL` with the name of a current Claude model.
5. Open **Deployments** and deploy once more. Now the assistant has a field to write in.

The server part is `functions/api/ask.ts`. It answers only questions from this website, at most eight a minute from one connection. When the AI does not answer, the visitor is sent to a person.

## How it is made

- The film: 268 pictures for phones and 222 for computers, drawn in 3D with Blender. It loads in small steps, from coarse to fine.
- At every stop a sharper picture takes over and the lake comes alive (`src/film/player.ts`).
- Visitors who prefer less motion, save data, use an older browser or have a device that is too slow for the film get still pictures and the same words. The page times one small picture before it loads the film.
- Payments go straight from the visitor to the wallet in `src/pay/tron.ts`. This website never sees or stores a key.

## Thanks to

[GSAP](https://gsap.com), [Lenis](https://github.com/darkroomengineering/lenis), [React](https://react.dev), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com), [Lucide](https://lucide.dev), [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), [Blender](https://www.blender.org) and the font [Unbounded](https://github.com/googlefonts/unbounded) (Open Font License). Mount Fuji and the cherry blossoms are photographs from [Unsplash](https://unsplash.com/license).
