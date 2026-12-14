// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { SITE_URL } from './src/config/site';

// https://astro.build/config
export default defineConfig({
  devToolbar: {
    enabled: false
  },
  site: SITE_URL,
  trailingSlash: 'always',
  server: {
    allowedHosts: ['.trycloudflare.com'],
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        !page.includes('/404') &&
        !page.includes('/500'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
