#!/usr/bin/env node
// Build a ready-to-send Telegram/WhatsApp message for a post, and optionally send it to a Telegram channel.
// Usage:
//   node scripts/social-post.mjs src/content/posts/<slug>.md            -> prints the message
//   TELEGRAM_BOT_TOKEN=... TELEGRAM_CHAT_ID=@channel node scripts/social-post.mjs <file> --send
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const [file, flag] = process.argv.slice(2);
if (!file) { console.error('usage: social-post.mjs <post.md> [--send]'); process.exit(1); }
const src = readFileSync(file, 'utf8');
const fm = src.split('---')[1] ?? '';
const get = (k) => fm.match(new RegExp(`^${k}:\\s*["']?(.+?)["']?\\s*$`, 'm'))?.[1] ?? '';
const title = get('title');
const description = get('description');
const emoji = get('heroEmoji') || '🔥';
if (/^draft:\s*true/m.test(fm)) { console.log('draft, skipping'); process.exit(0); }
const picks = [...fm.matchAll(/^\s+- title:\s*["']?(.+?)["']?\s*$/gm)].slice(0, 5).map((m) => `• ${m[1]}`);
const slug = basename(file).replace(/\.mdx?$/, '');
const url = `https://dailydealsworldwide.shop/blog/${slug}/?utm_source=telegram&utm_medium=social&utm_campaign=channel`;

const text = [
  `${emoji} ${title}`,
  '',
  description,
  '',
  picks.length ? `Top picks:\n${picks.join('\n')}\n` : '',
  `👉 ${url}`,
  '',
  '#ad As an Amazon Associate I earn from qualifying purchases. Prices change fast, check the live price on Amazon.in.',
].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');

if (flag !== '--send') { console.log(text); process.exit(0); }

const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
if (!token || !chat) { console.log('TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not set, skipping send'); process.exit(0); }
const api = (method, payload) =>
  fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  }).then((r) => r.json());

// Prefer the auto-generated portrait card as a photo post; fall back to a text post with a link preview.
const photo = `https://dailydealsworldwide.shop/img/ig/${slug}.png`;
let body = text.length <= 1024 ? await api('sendPhoto', { chat_id: chat, photo, caption: text }) : { ok: false };
if (!body.ok) body = await api('sendMessage', { chat_id: chat, text, link_preview_options: { url, prefer_large_media: true } });
if (!body.ok) { console.error('Telegram error:', body.description); process.exit(1); }
console.log(`Sent to ${chat}: message ${body.result.message_id}`);
