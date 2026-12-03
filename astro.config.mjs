import { defineConfig } from 'astro/config';
import { reviewMedia } from './scripts/review-media.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://paari.github.io',
  base: 'portfolio-site',
  vite: { plugins: [reviewMedia()] },
});
