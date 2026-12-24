import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        sparks: fileURLToPath(new URL('./index.html', import.meta.url)),
        timeless: fileURLToPath(new URL('./timeless/index.html', import.meta.url)),
      },
    },
  },
});
