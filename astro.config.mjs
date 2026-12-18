// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://praktika.example',
  i18n: {
    locales: ['el', 'en'],
    defaultLocale: 'el',
    routing: { prefixDefaultLocale: false },
  },
  build: { inlineStylesheets: 'always' },
});
