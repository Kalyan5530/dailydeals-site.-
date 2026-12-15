// Usage: npm run new-post -- "Best Lipsticks Under ₹500" beauty
// Creates src/content/posts/<slug>.md with a ready-to-fill template.
import { writeFileSync, existsSync } from 'node:fs';

const [title, category = 'home-kitchen'] = process.argv.slice(2);
if (!title) {
  console.error('Usage: npm run new-post -- "Post title" <category>');
  process.exit(1);
}
const slug = title.toLowerCase().replace(/₹/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const file = `src/content/posts/${slug}.md`;
if (existsSync(file)) { console.error(`${file} already exists`); process.exit(1); }
const today = new Date().toISOString().slice(0, 10);

writeFileSync(file, `---
title: "${title.replace(/"/g, '\\"')}"
description: "One or two sentences (max 170 characters) shown in Google results."
date: ${today}
category: ${category}
tags: []
heroEmoji: "🔥"
deals:
  - title: "Product name"
    store: amazon           # amazon | flipkart | myntra (default amazon)
    asin: "B0XXXXXXXX"      # Amazon only; or use: search: "store search words"
    # also:                 # optional: same product on another store
    #   - store: flipkart
    #     search: "flipkart search words"
    price: 499              # optional, in ₹ (shows 'price as of' date)
    mrp: 999                # optional, shows % off
    rating: 4.3             # optional
    badge: "Best overall"   # optional
    summary: "Why it's a good deal."
    pros: ["Pro 1", "Pro 2"]
    cons: ["Con 1"]
---

Intro paragraph: who this list is for and how you picked the products.

## Our picks
`);
console.log(`Created ${file}`);
