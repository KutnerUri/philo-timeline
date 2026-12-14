// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';
import { LANGS } from './src/i18n/core';

// Astro loads .env for pages, but not for this file, which is read first; so read it with Vite's loader.
const { SITE_URL: site } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
if (!site) throw new Error('SITE_URL is not set. Put it in .env, e.g. SITE_URL=https://philo.nefzen.dev');

// Served from the custom domain philo.nefzen.dev (GitHub Pages).
export default defineConfig({
  site,
  integrations: [
    // Every language version, each listing the others as hreflang alternates.
    // URL prefix -> hreflang; English is at the root. Languages without an hreflang are listed alone.
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: Object.fromEntries(LANGS.flatMap((l) => (l.hreflang ? [[l.code, l.hreflang]] : []))),
      },
    }),
  ],
  env: {
    schema: {
      // The "CODE" in CODE.goatcounter.com. Leave empty to turn analytics off.
      GOATCOUNTER_CODE: envField.string({ context: 'server', access: 'public', optional: true }),
    },
  },
});
