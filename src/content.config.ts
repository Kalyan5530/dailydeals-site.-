import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES } from './site.config';

const categorySlugs = CATEGORIES.map((c) => c.slug) as [string, ...string[]];

export const deal = z.object({
  title: z.string(),
  asin: z.string().optional(), // e.g. B0XXXXXXX (preferred: links straight to the product)
  search: z.string().optional(), // fallback: an Amazon.in search query
  url: z.string().url().optional(), // or a full amazon.in URL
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
