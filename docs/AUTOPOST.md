# Daily auto-post playbook

Instructions for the scheduled job (Claude) that adds one deal post per day.

## Steps
1. `git pull`, then `npm ci`.
2. Pick the category by rotation (if multiple runs per day, rotate by run: (day-of-year*3 + run-of-day) mod 6) over
   `fashion, beauty, home-kitchen, luggage, jewellery, furniture`.
3. List `src/content/posts/` and read titles. Choose a **new** topic in that category
   (no duplicate or near-duplicate titles). Good formats for Indian buyers:
   "Best X under ₹Y", "X for <occasion/season>", "Best X for <use case>", "Gift ideas for ...".
   Prefer timely angles: upcoming festivals, wedding season, monsoon, summer, back-to-school, sales.
4. Run `npm run new-post -- "<Title>" <category>` and fill the file:
   - `description` ≤ 170 characters, includes the main keyword.
   - 120 to 250 words of useful intro + "How we chose" / buying tips, written for India (₹, Indian sizes, climate, brands available on Amazon.in).
   - 5 to 10 `deals`. Each one has `title`, `search` (specific Amazon.in search words), `summary`, 2 to 3 `pros`, 1 `cons`, and an optional `badge`.
   - **Feature top brands** sold on Amazon.in. Put the brand in both `title` and `search`, e.g. `title: "Prestige Iris 750W mixer grinder"`, `search: "Prestige Iris 750W mixer grinder"`.
     Use real, well-known product lines only. Examples by category:
     fashion: Levi's, Allen Solly, Puma, Fastrack, Titan, Bata, Campus, BIBA, W; beauty: Lakmé, Maybelline, Minimalist, The Derma Co, Mamaearth, Nivea, Cetaphil, L'Oréal;
     home-kitchen: Prestige, Pigeon, Philips, Bajaj, Milton, Borosil, Butterfly, Havells; luggage: American Tourister, Safari, VIP, Skybags, Wildcraft;
     jewellery: GIVA, Zaveri Pearls, Shining Diva, Peora, Silver Shine; furniture: Green Soul, Wakefit, Sleepyhead, Nilkamal, Featherlite.
   - If several runs happen per day, check today's existing posts and pick a different category/topic for each run.
5. `npm run build` must pass. Then commit as `post: <title>` and push (or open a PR, per current mode).

## SEO rules for titles (quick wins)
- Target long-tail searches a new site can rank for: "best <product> under ₹<price>", "best <product> for <use case> in India", "<brand A> vs <brand B>". Avoid head terms like "best phones".
- Put the year in titles of buying guides when relevant ("... in 2027"); update `updated:` when refreshing an old post instead of writing a near-duplicate.
- In the intro, link to one or two related older posts (`/blog/<slug>/`) and to `/amazon-sale-calendar/` when a sale is near.

## Sale-event timing (India)
Check `/amazon-sale-calendar/` (src/pages/amazon-sale-calendar.astro). In the **10 days before** a big sale, make at least one post per day a
sale-prep post ("Best <category> deals to watch in Amazon <sale name> 2027"). When Amazon confirms dates, update the calendar page
(`confirmed: true`, `dates`, bump `UPDATED`). Upcoming: Great Republic Day Sale (expected mid-January), Valentine's gifting (early February).

## Hard rules (Amazon Associates compliance)
- **Never invent ASINs, prices, MRPs, ratings, or review counts.** Use `search:` links only, unless an ASIN/price was verified live on Amazon.in in this run.
- Never claim to have personally tested a product.
- No product images copied from Amazon.
- Do not mention or imply Amazon endorses the site.
- Keep the affiliate disclosure (the layout adds it automatically; do not remove it).
- No medical, health or safety claims for beauty products beyond what the category says generically.
