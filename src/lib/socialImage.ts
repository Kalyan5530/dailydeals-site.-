// Renders share images (PNG) for posts at build time: no external service, no browser.
// - og:   1200x630  (WhatsApp / Telegram / X / Facebook link previews)
// - card: 1080x1350 (Instagram feed, Pinterest pins, WhatsApp Channel image posts)
import { Resvg } from '@resvg/resvg-js';
import { resolve } from 'node:path';
import { SITE } from '../site.config';

// Resolved from the project root (astro build runs there); import.meta.url would point into the bundle.
const fontFiles = ['NotoSans_700Bold.ttf', 'NotoSans_400Regular.ttf'].map((f) => resolve('src/assets/fonts', f));

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const noEmoji = (s: string) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();

/** Greedy word wrap by an approximate character width. */
function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = noEmoji(text).split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxChars && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, '') + '…';
    return kept;
  }
  return lines;
}

const tspans = (lines: string[], x: number, y: number, lh: number) =>
  lines.map((l, i) => `<tspan x="${x}" y="${y + i * lh}">${esc(l)}</tspan>`).join('');

export interface ImageInput { title: string; category: string; picks?: string[] }

export function ogSvg({ title, category }: ImageInput): string {
  const lines = wrap(title, 30, 4);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3e8"/><stop offset="1" stop-color="#ffd2a8"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="70" y="60" width="72" height="72" rx="16" fill="#ff6b00"/>
  <text x="106" y="111" font-family="Noto Sans" font-weight="700" font-size="44" fill="#fff" text-anchor="middle">D</text>
  <text x="162" y="108" font-family="Noto Sans" font-weight="700" font-size="34" fill="#111">Daily Deals <tspan fill="#ff6b00">Worldwide</tspan></text>
  <rect x="70" y="170" width="${24 + category.length * 14}" height="44" rx="22" fill="#111"/>
  <text x="${82 + (category.length * 14) / 2}" y="200" font-family="Noto Sans" font-weight="700" font-size="24" fill="#fff" text-anchor="middle">${esc(category)}</text>
  <text font-family="Noto Sans" font-weight="700" font-size="58" fill="#111">${tspans(lines, 70, 300, 72)}</text>
  <text x="70" y="580" font-family="Noto Sans" font-weight="700" font-size="28" fill="#c94f00">${esc(SITE.url.replace('https://', ''))}</text>
</svg>`;
}

export function cardSvg({ title, category, picks = [] }: ImageInput): string {
  const lines = wrap(title, 24, 4);
  const titleEnd = 330 + lines.length * 84;
  const pickLines = picks.slice(0, 4).map((p) => wrap(p, 44, 1)[0]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3e8"/><stop offset="1" stop-color="#ffc999"/></linearGradient></defs>
  <rect width="1080" height="1350" fill="url(#g)"/>
  <rect x="80" y="80" width="84" height="84" rx="20" fill="#ff6b00"/>
  <text x="122" y="140" font-family="Noto Sans" font-weight="700" font-size="52" fill="#fff" text-anchor="middle">D</text>
  <text x="188" y="137" font-family="Noto Sans" font-weight="700" font-size="40" fill="#111">Daily Deals <tspan fill="#ff6b00">Worldwide</tspan></text>
  <text x="80" y="250" font-family="Noto Sans" font-weight="700" font-size="34" fill="#c94f00">${esc(category.toUpperCase())}</text>
  <text font-family="Noto Sans" font-weight="700" font-size="72" fill="#111">${tspans(lines, 80, 340, 84)}</text>
  ${pickLines.map((p, i) => `<circle cx="94" cy="${titleEnd + 57 + i * 62}" r="10" fill="#ff6b00"/><text x="120" y="${titleEnd + 70 + i * 62}" font-family="Noto Sans" font-size="38" fill="#333">${esc(p)}</text>`).join('')}
  <rect x="80" y="1150" width="920" height="110" rx="55" fill="#ff6b00"/>
  <text x="540" y="1220" font-family="Noto Sans" font-weight="700" font-size="40" fill="#fff" text-anchor="middle">Full list: ${esc(SITE.url.replace('https://', ''))}</text>
</svg>`;
}

export function renderPng(svg: string): Uint8Array {
  const r = new Resvg(svg, { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Noto Sans' } });
  return r.render().asPng();
}
