// ============================================================
//  SITE SETTINGS: edit this file to change the whole site.
// ============================================================

// Your Amazon Associates tracking ID (looks like "yourname-21").
// Find it at https://affiliate-program.amazon.in -> top-right menu.
// Replace the placeholder below, commit, and every link updates.
export const AMAZON_TAG = 'dailydeal056e-21';

export const SITE = {
  name: 'Daily Deals Worldwide',
  shortName: 'DailyDeals',
  url: 'https://dailydealsworldwide.shop',
  tagline: 'Handpicked Amazon.in deals, every single day',
  description:
    'Daily handpicked Amazon India deals on fashion, beauty, home & kitchen, luggage, jewellery and furniture. Honest picks, best prices in ₹.',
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

/** Build an Amazon.in affiliate URL from an ASIN, a search query, or a full amazon.in URL. */
export function amazonUrl(opts: { asin?: string; search?: string; url?: string }): string {
  let u: URL;
  if (opts.asin) u = new URL(`https://www.amazon.in/dp/${opts.asin}`);
  else if (opts.url) u = new URL(opts.url);
  else u = new URL(`https://www.amazon.in/s?k=${encodeURIComponent(opts.search ?? '')}`);
  u.searchParams.set('tag', AMAZON_TAG);
  return u.toString();
}

export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
