#!/usr/bin/env node
// Publish a post's auto-generated 1080x1350 card to Instagram (Business/Creator account) via the Graph API.
// Env: IG_USER_ID, IG_ACCESS_TOKEN (long-lived), optional GRAPH_API_VERSION (default v23.0).
// Usage: node scripts/instagram-post.mjs src/content/posts/<slug>.md
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const file = process.argv[2];
const { IG_USER_ID: user, IG_ACCESS_TOKEN: token, GRAPH_API_VERSION: ver = 'v23.0' } = process.env;
if (!user || !token) { console.log('IG_USER_ID / IG_ACCESS_TOKEN not set, skipping Instagram'); process.exit(0); }

const fm = readFileSync(file, 'utf8').split('---')[1] ?? '';
if (/^draft:\s*true/m.test(fm)) process.exit(0);
const get = (k) => fm.match(new RegExp(`^${k}:\\s*["']?(.+?)["']?\\s*$`, 'm'))?.[1] ?? '';
const slug = basename(file).replace(/\.mdx?$/, '');
const category = get('category');
const tags = (get('tags').match(/[\w-]+/g) ?? []).map((t) => `#${t.replace(/-/g, '')}`);

const caption = [
  `${get('heroEmoji') || '🔥'} ${get('title')}`,
  '',
  get('description'),
  '',
  '🔗 Full list with Amazon.in links: link in bio (dailydealsworldwide.shop)',
  '',
  '#ad As an Amazon Associate I earn from qualifying purchases.',
  '',
  [...new Set([...tags, `#${category.replace(/-/g, '')}`, '#amazonfinds', '#amazonindia', '#dealsindia', '#budgetshopping'])].slice(0, 15).join(' '),
].join('\n');

const g = async (path, params) => {
  const r = await fetch(`https://graph.facebook.com/${ver}/${path}`, { method: 'POST', body: new URLSearchParams({ ...params, access_token: token }) });
  const j = await r.json();
  if (j.error) throw new Error(`${path}: ${j.error.message}`);
  return j;
};

const image_url = `https://dailydealsworldwide.shop/social/${slug}.png`;
const { id: creation_id } = await g(`${user}/media`, { image_url, caption });
// Instagram processes the image asynchronously; give it a moment before publishing.
for (let i = 0; i < 10; i++) {
  const r = await fetch(`https://graph.facebook.com/${ver}/${creation_id}?fields=status_code&access_token=${token}`).then((x) => x.json());
  if (r.status_code === 'FINISHED') break;
  if (r.status_code === 'ERROR') throw new Error('Instagram could not process the image');
  await new Promise((s) => setTimeout(s, 5000));
}
const { id } = await g(`${user}/media_publish`, { creation_id });
console.log(`Published to Instagram: media ${id}`);
