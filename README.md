# Daily Deals Worldwide

Static affiliate deals site (Amazon.in, plus Flipkart and Myntra once set up) for **dailydealsworldwide.shop**, built with [Astro](https://astro.build) and hosted free on Cloudflare Pages.

## Day-to-day

| Task | How |
|---|---|
| Set your Amazon tag | Edit `AMAZON_TAG` in `src/site.config.ts` |
| Turn on Flipkart / Myntra | Fill `FLIPKART` / `MYNTRA` in `src/site.config.ts` (see [docs/STORES.md](docs/STORES.md)) |
| New post | `npm run new-post -- "Best Lipsticks Under ₹500" beauty`, then fill the `.md` file |
| Preview locally | `npm install && npm run dev` → http://localhost:4321 |
| Publish | Commit and push to `main`. Cloudflare rebuilds in about a minute |

Categories: `fashion`, `beauty`, `home-kitchen`, `luggage`, `jewellery`, `furniture` (edit in `src/site.config.ts`).

## Writing a post

A post is **one Markdown file** in `src/content/posts/`. The file name becomes the URL (`/blog/<file-name>/`).
Products go in the `deals:` list in the frontmatter and render automatically as deal boxes under the text:

```yaml
deals:
  - title: "Product name"
    asin: "B0XXXXXXXX"   # best: links straight to the product
    # search: "words"    # or a store search instead of an ASIN
    # store: myntra      # amazon (default) | flipkart | myntra
    # link: "https://..."  # ready-made network short link (EarnKaro / Cuelinks)
    # also:              # extra "Also on Flipkart" button
    #   - { store: flipkart, search: "words" }
    price: 499           # optional ₹, shown with a "price as of" date
    mrp: 999             # optional, shows % off
    rating: 4.3
    badge: "Best overall"
    summary: "Why it's good"
    pros: ["..."]
    cons: ["..."]
```

To place a box inside the text instead, name the file `.mdx` and write `<DealBox title="..." asin="B0..." price={499} />` anywhere.

Set `draft: true` to hide a post. Add `updated: YYYY-MM-DD` when you refresh prices.

## Amazon Associates compliance notes

- Every page footer and post carries the required disclosure; `/disclosure/` has the full statement.
- Amazon requires prices to be current. Only add `price` when you have just checked it, and update `updated:` when you re-check. Without `price`, the box shows only the "Check price" button.
- Don't copy product photos from Amazon pages. Use images from SiteStripe / PA-API or your own.
- Links use `rel="sponsored nofollow"` as Google requires for affiliate links.

## Deploy (Cloudflare Workers)

Connected via Cloudflare Workers Builds: build command `npm run build`, deploy command `npx wrangler deploy` (reads `wrangler.jsonc`, which serves `dist/` as static assets). Set `NODE_VERSION=22`.
