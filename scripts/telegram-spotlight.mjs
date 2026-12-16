#!/usr/bin/env node
// "Deal spotlight": posts ONE deal from an existing post to the Telegram channel.
// Runs every 2 hours from a GitHub Action, rotating through every deal on the site,
// so the channel stays active between the 3 daily site posts.
// Usage: TELEGRAM_BOT_TOKEN=... TELEGRAM_CHAT_ID=@channel node scripts/telegram-spotlight.mjs [--dry-run]
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';

const DIR = 'src/content/posts';
const SITE = 'https://dailydealsworldwide.shop';
const TAG = 'dailydeal056e-21';

// Flatten every deal of every published post, newest posts first.
const deals = readdirSync(DIR)
  .filter((f) => /\.mdx?$/.test(f))
  .map((f) => ({ slug: f.replace(/\.mdx?$/, ''), fm: parse(readFileSync(`${DIR}/${f}`, 'utf8').split('---')[1] ?? '') ?? {} }))
  .filter((p) => !p.fm.draft && Array.isArray(p.fm.deals))
  .sort((a, b) => String(b.fm.date).localeCompare(String(a.fm.date)))
  .flatMap((p) => p.fm.deals.map((d) => ({ ...d, post: p })));
if (!deals.length) { console.log('No deals found'); process.exit(0); }

// Deterministic rotation: a new deal every 2-hour slot, cycling through all deals.
const slot = Math.floor(Date.now() / (2 * 3600 * 1000));
const d = deals[slot % deals.length];
const p = d.post;

const amazon = new URL(d.asin ? `https://www.amazon.in/dp/${d.asin}` : d.url ?? `https://www.amazon.in/s?k=${encodeURIComponent(d.search ?? d.title)}`);
amazon.searchParams.set('tag', TAG);
const guide = `${SITE}/blog/${p.slug}/?utm_source=telegram&utm_medium=social&utm_campaign=spotlight`;

const lines = [
  `${p.fm.heroEmoji ?? '🔥'} Deal spotlight${d.badge ? ` · ${d.badge}` : ''}`,
  '',
  `${d.title}`,
  d.summary ? `\n${d.summary}` : '',
  ...(d.pros?.length ? ['', ...d.pros.slice(0, 3).map((x) => `✅ ${x}`)] : []),
  '',
  `🛒 Check today's price on Amazon.in: ${amazon}`,
  `📖 Full guide: ${p.fm.title}\n${guide}`,
  '',
  '#ad As an Amazon Associate I earn from qualifying purchases. Prices change fast, check the live price on Amazon.in.',
];
const text = lines.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');

if (process.argv.includes('--dry-run')) { console.log(text); process.exit(0); }
const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
if (!token || !chat) { console.log('Telegram secrets not set, skipping'); process.exit(0); }
const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ chat_id: chat, text, link_preview_options: { url: guide, prefer_large_media: true } }),
}).then((x) => x.json());
if (!r.ok) { console.error('Telegram error:', r.description); process.exit(1); }
console.log(`Spotlight sent (deal ${slot % deals.length + 1}/${deals.length}): message ${r.result.message_id}`);
