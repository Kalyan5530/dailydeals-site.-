import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES, STORE_IDS } from './site.config';

const categorySlugs = CATEGORIES.map((c) => c.slug) as [string, ...string[]];

const store = z.enum(STORE_IDS);

// The same product on another store, shown as an extra "Also on Flipkart" button.
const altOffer = z.object({
  store,
  search: z.string().optional(), // store search words (defaults to the deal title)
  url: z.string().url().optional(), // plain product URL on that store
  link: z.string().url().optional(), // ready-made affiliate link from a network
});

export const deal = z.object({
  title: z.string(),
  store: store.default('amazon'), // amazon | flipkart | myntra
  asin: z.string().optional(), // Amazon only, e.g. B0XXXXXXX (links straight to the product)
  search: z.string().optional(), // fallback: a search query on the store
  url: z.string().url().optional(), // or a full product URL on the store
  link: z.string().url().optional(), // or a ready-made affiliate link (EarnKaro / Cuelinks short link)
  also: z.array(altOffer).default([]),
  price: z.number().optional(), // deal price in ₹
  mrp: z.number().optional(), // list price in ₹ (shows % off)
  rating: z.number().min(0).max(5).optional(),
  image: z.string().optional(), // only Amazon-approved image URLs (SiteStripe / PA-API) or your own
  badge: z.string().optional(), // e.g. "Best value", "Editor's pick"
  pros: z.array(z.string()).default([]),
  cons: z.array(z.string()).default([]),
  summary: z.string().optional(),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(170),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.enum(categorySlugs),
    tags: z.array(z.string()).default([]),
    heroEmoji: z.string().default('🔥'),
    draft: z.boolean().default(false),
    deals: z.array(deal).default([]),
  }),
});

export const collections = { posts };
