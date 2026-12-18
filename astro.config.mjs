// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // SITE_URL and BASE_PATH are set by the GitHub Pages workflow; local dev serves from /.
  site: process.env.SITE_URL ?? 'https://praktika.example',
  base: process.env.BASE_PATH ?? '/',
  i18n: {
    locales: ['el', 'en'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  build: { inlineStylesheets: 'always' },
});
