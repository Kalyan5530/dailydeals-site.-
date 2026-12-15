import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://dailydealsworldwide.shop',
  trailingSlash: 'ignore',
  integrations: [mdx(), sitemap()],
  build: { inlineStylesheets: 'always' },
});
