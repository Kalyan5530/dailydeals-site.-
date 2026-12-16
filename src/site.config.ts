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

// ------------------------------------------------------------
//  GOOGLE ADS (paid traffic). Everything stays OFF while `id` is ''.
//  Setup steps: docs/GOOGLE-ADS.md
// ------------------------------------------------------------
export const GOOGLE_ADS = {
  // Google tag ID from Google Ads -> Goals -> Conversions, looks like 'AW-1234567890'.
  id: 'AW-18637647712',
  // Conversion label of the "Amazon outbound click" action (the part after the '/'
  // in send_to: 'AW-1234567890/AbCdEfGh123'). Leave '' to load the tag without conversions.
  amazonClickLabel: 'bZk1CMy0rM0dEODej7dF',
  // A SECOND Amazon tracking ID used only for visitors who arrived from a Google ad
  // (create it in Associates Central -> Manage Tracking IDs, e.g. 'dailydeal-ads-21').
  // Your Associates earnings report then shows exactly what the ads earned.
  // Leave '' to use AMAZON_TAG for everyone.
  adsAmazonTag: 'dailydealads-21',
};
