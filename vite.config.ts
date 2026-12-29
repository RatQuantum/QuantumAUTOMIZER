// @ts-expect-error part of Node itself, its types are not installed here
import { createHash } from 'node:crypto';
// @ts-expect-error part of Node itself, its types are not installed here
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Browsers keep the pictures for a year. This number changes with every new picture, so visitors always get the latest ones.
const pictures = createHash('sha1');
for (const f of readdirSync('public/view').sort()) pictures.update(f).update(readFileSync(`public/view/${f}`));

// https://vitejs.dev/config/
export default defineConfig({
  base: './', // the site works at the top of a domain and inside a folder
  plugins: [react()],
  define: { __PICTURES__: JSON.stringify(pictures.digest('hex').slice(0, 8)) },
  build: { target: 'es2020', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
