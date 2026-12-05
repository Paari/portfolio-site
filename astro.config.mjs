import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://paari.github.io',
  base: 'portfolio-site',
  // The dev toolbar sits where the case studies' project dock is.
  devToolbar: { enabled: false },
});
