import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { readdirSync, readFileSync } from 'node:fs';

// lastmod per post URL, read from frontmatter (updated > date), so Google and Bing recrawl changed posts first.
const POSTS_DIR = './src/content/posts';
const lastmod = new Map();
for (const f of readdirSync(POSTS_DIR)) {
  if (!/\.mdx?$/.test(f)) continue;
  const fm = readFileSync(`${POSTS_DIR}/${f}`, 'utf8').split('---')[1] ?? '';
  const pick = (k) => fm.match(new RegExp(`^${k}:\\s*["']?([0-9-]{10})`, 'm'))?.[1];
  const d = pick('updated') ?? pick('date');
  if (d) lastmod.set(`/blog/${f.replace(/\.mdx?$/, '')}/`, new Date(d).toISOString());
}
const newest = [...lastmod.values()].sort().at(-1);

export default defineConfig({
  site: 'https://dailydealsworldwide.shop',
  trailingSlash: 'ignore',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/dashboard'),
      serialize(item) {
        const path = new URL(item.url).pathname;
        const lm = lastmod.get(path) ?? (path === '/' || path === '/blog/' || path.startsWith('/category/') ? newest : undefined);
        return lm ? { ...item, lastmod: lm } : item;
      },
    }),
  ],
  build: { inlineStylesheets: 'always' },
});
