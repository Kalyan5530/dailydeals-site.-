// Cross-posts newly added deal posts to Pinterest and Blogger.
// Run by .github/workflows/crosspost.yml after a push to main.
// Every platform is optional: it is skipped when its secrets are not set.
// Links point to OUR site (not Amazon), so the platforms don't need listing in Amazon Associates.
//
// Usage: node scripts/crosspost.mjs <path-to-post.md> [...more]
//   DRY_RUN=1 prints what would be posted.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { basename } from 'node:path';
import { parse } from 'yaml';

const SITE = 'https://dailydealsworldwide.shop';
const env = process.env;
const DRY = env.DRY_RUN === '1';
const CATS = { fashion: 'Fashion', beauty: 'Beauty', 'home-kitchen': 'Home & Kitchen', luggage: 'Luggage', jewellery: 'Jewellery', furniture: 'Furniture' };

const esc = (s = '') => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const utm = (url, source) => `${url}?utm_source=${source}&utm_medium=social&utm_campaign=crosspost`;
const LOG = 'data/crosspost-log.json';
const log = existsSync(LOG) ? JSON.parse(readFileSync(LOG, 'utf8')) : {};
const record = (slug, platform, entry) => {
  log[slug] ??= {};
  log[slug][platform] = { ...entry, at: new Date().toISOString() };
};

function load(file) {
  const raw = readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!m) throw new Error(`No frontmatter in ${file}`);
  const data = parse(m[1]);
  const slug = basename(file).replace(/\.mdx?$/, '');
  return { ...data, slug, url: `${SITE}/blog/${slug}/`, pin: `${SITE}/img/pin/${slug}.png` };
}

async function waitLive(url, tries = 30) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { method: 'HEAD' }).catch(() => null);
    if (r?.ok) return true;
    await sleep(20_000);
  }
  return false;
}

async function api(url, opts, label) {
  const r = await fetch(url, opts);
  const text = await r.text();
  if (!r.ok) throw new Error(`${label} ${r.status}: ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : {};
}

// ---------- Pinterest (API v5) ----------
async function pinterest(p) {
  const { PINTEREST_APP_ID: id, PINTEREST_APP_SECRET: secret, PINTEREST_REFRESH_TOKEN: refresh, PINTEREST_BOARD_ID: board } = env;
  if (!id || !secret || !refresh || !board) return console.log('Pinterest: skipped (secrets not set)');
  const body = {
    board_id: board,
    title: p.title.slice(0, 100),
    description: `${p.description} #${(CATS[p.category] || '').replace(/\W/g, '')} #AmazonIndia #DealsIndia`.slice(0, 500),
    link: utm(p.url, 'pinterest'),
    alt_text: p.title.slice(0, 500),
    media_source: { source_type: 'image_url', url: p.pin },
  };
  if (DRY) return console.log('Pinterest (dry run):', body);
  const tok = await api('https://api.pinterest.com/v5/oauth/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
  }, 'Pinterest token');
  const pin = await api('https://api.pinterest.com/v5/pins', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tok.access_token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }, 'Pinterest pin');
  record(p.slug, 'pinterest', { status: 'ok', url: `https://www.pinterest.com/pin/${pin.id}/` });
  console.log(`Pinterest: created pin ${pin.id}`);
}

// ---------- Blogger (API v3) ----------
async function blogger(p) {
  const { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secret, GOOGLE_REFRESH_TOKEN: refresh, BLOGGER_BLOG_ID: blog } = env;
  if (!id || !secret || !refresh || !blog) return console.log('Blogger: skipped (secrets not set)');
  // A short summary that links back for the full list: avoids duplicate content and sends readers to the main site.
  const items = (p.deals || []).map((d) => `<li><strong>${esc(d.title)}</strong>${d.summary ? `: ${esc(d.summary)}` : ''}</li>`).join('');
  const content = `
<p>${esc(p.description)}</p>
<p><img src="${p.pin.replace('/pin/', '/og/')}" alt="${esc(p.title)}" width="600"></p>
<h3>Our picks at a glance</h3>
<ul>${items}</ul>
<p><strong>👉 <a href="${utm(p.url, 'blogger')}">See the full list with today's prices on Daily Deals Worldwide</a></strong></p>
<p><small>Originally published at <a href="${p.url}" rel="canonical">${p.url}</a>.</small></p>`;
  const body = { kind: 'blogger#post', title: p.title, content, labels: [CATS[p.category], 'Amazon India deals'].filter(Boolean) };
  if (DRY) return console.log('Blogger (dry run):', { ...body, content: content.slice(0, 300) + '…' });
  const tok = await api('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: 'refresh_token' }),
  }, 'Google token');
  const post = await api(`https://www.googleapis.com/blogger/v3/blogs/${blog}/posts/`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tok.access_token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }, 'Blogger post');
  record(p.slug, 'blogger', { status: 'ok', url: post.url });
  console.log(`Blogger: published ${post.url}`);
}

const files = process.argv.slice(2).filter((f) => /\.mdx?$/.test(f));
if (!files.length) { console.log('No new posts to cross-post.'); process.exit(0); }
let failed = false;
for (const f of files) {
  const p = load(f);
  if (p.draft) { console.log(`${p.slug}: draft, skipped`); continue; }
  console.log(`\n== ${p.title}`);
  if (!DRY && !(await waitLive(p.pin))) { console.error(`${p.slug}: not live after 10 min, skipping`); failed = true; continue; }
  for (const [name, fn] of [['pinterest', pinterest], ['blogger', blogger]]) {
    if (log[p.slug]?.[name]?.status === 'ok') { console.log(`${name}: already posted, skipped`); continue; }
    try { await fn(p); } catch (e) { console.error(e.message); failed = true; if (!DRY) record(p.slug, name, { status: 'error', error: e.message.slice(0, 200) }); }
  }
}
if (!DRY) writeFileSync(LOG, JSON.stringify(log, null, 2) + '\n');
process.exit(failed ? 1 : 0);
