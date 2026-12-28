import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  base: './', // the site works at the top of a domain and inside a folder
  plugins: [react()],
  build: { target: 'es2020', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
