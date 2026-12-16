// ============================================================
//  SITE SETTINGS: edit this file to change the whole site.
// ============================================================

// ---------------- AFFILIATE IDS ----------------
// Amazon Associates tracking ID (looks like "yourname-21").
// Find it at https://affiliate-program.amazon.in -> top-right menu.
export const AMAZON_TAG = 'dailydeal056e-21';

// Flipkart and Myntra. A store shows on the site only once it is set up.
// Until then its deals and buttons are hidden (the build prints a warning).
//
//  network      Who pays you, shown in the disclosure, e.g. 'Cuelinks' or 'EarnKaro'.
//               Required for Myntra; for Flipkart leave '' if you use a direct affid.
//  affid        Direct Flipkart Affiliate ID (affiliate.flipkart.com). Adds ?affid=<id>.
//  linkTemplate Deep-link template from an affiliate network (Cuelinks, INRDeals,
//               vCommission...). Copy it from the network's "deep link" / link-kit page
//               and put {url} where the encoded store URL goes, e.g.
//               'https://<network-domain>/?cid=12345&url={url}'
//
// With only `network` set (no affid / linkTemplate), a deal needs a ready-made
// affiliate link pasted as `link:` (e.g. an EarnKaro or Cuelinks short link).
export const FLIPKART = { affid: '', linkTemplate: '', network: '' };
export const MYNTRA = { linkTemplate: '', network: '' };

export const SITE = {
  name: 'Daily Deals Worldwide',
  shortName: 'DailyDeals',
  url: 'https://dailydealsworldwide.shop',
  tagline: 'Handpicked deals from top Indian stores, every single day',
  description:
    'Daily handpicked deals from Amazon.in and other top Indian stores on fashion, beauty, home & kitchen, luggage, jewellery and furniture. Honest picks, best prices in ₹.',
  locale: 'en_IN',
  lang: 'en-IN',
  contactEmail: 'hello@dailydealsworldwide.shop',
  ownerName: 'Kalyan',
};

// Community channels. Leave a value '' to hide it everywhere on the site.
// Paste the public invite link once you create the channel.
export const SOCIAL = {
  telegram: '', // e.g. 'https://t.me/dailydealsworldwide'
  whatsapp: '', // e.g. 'https://whatsapp.com/channel/XXXX'
  instagram: '', // e.g. 'https://instagram.com/dailydealsworldwide'
  youtube: '', // e.g. 'https://youtube.com/@dailydealsworldwide'
  pinterest: '', // e.g. 'https://in.pinterest.com/dailydealsworldwide'
};

// Search engine ownership tokens (only the content="..." value).
// Easier option: verify through Cloudflare DNS instead and leave these ''.
export const VERIFY = {
  google: '',
  bing: '',
};

export const CATEGORIES = [
  { slug: 'fashion', name: 'Fashion', emoji: '👗', blurb: 'Clothing, footwear, watches and accessories for men and women.' },
  { slug: 'beauty', name: 'Beauty & Personal Care', emoji: '💄', blurb: 'Skincare, makeup, haircare and grooming essentials.' },
  { slug: 'home-kitchen', name: 'Home & Kitchen', emoji: '🍳', blurb: 'Kitchen gadgets, cookware, appliances and home decor.' },
  { slug: 'luggage', name: 'Luggage & Bags', emoji: '🧳', blurb: 'Trolley bags, backpacks and travel accessories.' },
  { slug: 'jewellery', name: 'Jewellery', emoji: '💍', blurb: 'Fashion jewellery, silver, gold-plated and everyday pieces.' },
  { slug: 'furniture', name: 'Furniture', emoji: '🛋️', blurb: 'Study tables, chairs, storage, beds and sofas.' },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];

// ---------------- STORES ----------------
export const STORE_IDS = ['amazon', 'flipkart', 'myntra'] as const;
export type StoreId = (typeof STORE_IDS)[number];

interface StoreDef {
  id: StoreId;
  name: string; // shown on buttons: "Check price on <name>"
  host: string; // allowed host for `url:` (and its subdomains)
  active: boolean;
  /** Disclosure sentence for /disclosure/ and footer. */
  disclosure: string;
  productUrl?: (id: string) => string;
  searchUrl: (q: string) => string;
  /** Turn a plain store URL into a tracked affiliate URL (null: only per-deal `link:` works). */
  track: (u: URL) => string | null;
}

const wrap = (template: string, u: URL) => template.replace('{url}', encodeURIComponent(u.toString()));

export const STORES: Record<StoreId, StoreDef> = {
  amazon: {
    id: 'amazon',
    name: 'Amazon',
    host: 'amazon.in',
    active: Boolean(AMAZON_TAG),
    disclosure: 'As an Amazon Associate I earn from qualifying purchases.',
    productUrl: (asin) => `https://www.amazon.in/dp/${asin}`,
    searchUrl: (q) => `https://www.amazon.in/s?k=${encodeURIComponent(q)}`,
    track: (u) => {
      u.searchParams.set('tag', AMAZON_TAG);
      return u.toString();
    },
  },
  flipkart: {
    id: 'flipkart',
    name: 'Flipkart',
    host: 'flipkart.com',
    active: Boolean(FLIPKART.affid || FLIPKART.linkTemplate || FLIPKART.network),
    disclosure: `We earn a commission from qualifying Flipkart purchases${FLIPKART.network ? ` through the ${FLIPKART.network} affiliate network` : ' through the Flipkart Affiliate programme'}.`,
    searchUrl: (q) => `https://www.flipkart.com/search?q=${encodeURIComponent(q)}`,
    track: (u) => {
      if (FLIPKART.linkTemplate) return wrap(FLIPKART.linkTemplate, u);
      if (!FLIPKART.affid) return null;
      u.searchParams.set('affid', FLIPKART.affid);
      return u.toString();
    },
  },
  myntra: {
    id: 'myntra',
    name: 'Myntra',
    host: 'myntra.com',
    active: Boolean(MYNTRA.network),
    disclosure: `We earn a commission from qualifying Myntra purchases through the ${MYNTRA.network} affiliate network.`,
    searchUrl: (q) => {
      const slug = q.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return `https://www.myntra.com/${slug}?rawQuery=${encodeURIComponent(q)}`;
    },
    track: (u) => (MYNTRA.linkTemplate ? wrap(MYNTRA.linkTemplate, u) : null),
  },
};

export const activeStores = () => STORE_IDS.map((id) => STORES[id]).filter((s) => s.active);
/** "Amazon.in, Flipkart and Myntra" style list of the stores that are live. */
export const storeList = () => {
  const n = activeStores().map((s) => (s.id === 'amazon' ? 'Amazon.in' : s.name));
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n.at(-1)}` : n[0] ?? '';
};

const hostOk = (u: URL, host: string) => u.hostname === host || u.hostname.endsWith(`.${host}`);

export interface LinkOpts {
  store?: StoreId;
  asin?: string; // Amazon only
  search?: string;
  url?: string; // plain product URL on the store
  link?: string; // ready-made affiliate link from a network, used as-is
}

/**
 * Affiliate URL for a deal, or null when the store is not set up yet
 * (callers hide the deal / button in that case).
 */
export function storeUrl(opts: LinkOpts): string | null {
  const store = STORES[opts.store ?? 'amazon'];
  if (!store.active) return null;
  if (opts.link) return opts.link;
  let u: URL;
  if (opts.asin && store.productUrl) u = new URL(store.productUrl(opts.asin));
  else if (opts.url) {
    u = new URL(opts.url);
    if (!hostOk(u, store.host)) throw new Error(`Deal url ${opts.url} is not on ${store.host} (store: ${store.id})`);
  } else u = new URL(store.searchUrl(opts.search ?? ''));
  return store.track(u);
}

/** Back-compat helper used by older code: Amazon link. */
export function amazonUrl(opts: { asin?: string; search?: string; url?: string }): string {
  return storeUrl({ ...opts, store: 'amazon' })!;
}

export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
