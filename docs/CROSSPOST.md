# Cross-posting and tracking

New posts pushed to `main` are cross-posted by `.github/workflows/crosspost.yml` (`scripts/crosspost.mjs`).
Results go to `data/crosspost-log.json` and show on the tracker at **/dashboard/**.
Every cross-post links back to the site (with `utm_source`), never straight to Amazon.

Secrets go in GitHub → repo → Settings → Secrets and variables → Actions → New repository secret.
Never paste them into chat or commit them.

## Pinterest (free Business account)
1. Convert or create a Pinterest **Business** account and create a board, e.g. "Amazon India Deals".
2. https://developers.pinterest.com/apps/ → Connect app → fill in the details (website: https://dailydealsworldwide.shop). New apps start with **Trial** access. Request **Standard** access so pins are public (review takes a few days).
3. In the app, generate an access token with scopes `boards:read, pins:read, pins:write` and copy the **refresh token**.
4. Board ID: open the board → `GET https://api.pinterest.com/v5/boards` with your token, or ask Claude.
5. Secrets: `PINTEREST_APP_ID`, `PINTEREST_APP_SECRET`, `PINTEREST_REFRESH_TOKEN`, `PINTEREST_BOARD_ID`.

## Blogger (free)
1. Create a blog at https://www.blogger.com (e.g. dailydealsindia.blogspot.com). The Blog ID is the number in the dashboard URL (`blogID=...`).
2. https://console.cloud.google.com → new project → enable **Blogger API v3**.
3. OAuth consent screen: External, add yourself as a test user, then **Publish app** (otherwise refresh tokens expire after 7 days).
4. Credentials → Create OAuth client ID → **Web application**, with redirect URI `https://developers.google.com/oauthplayground`.
5. https://developers.google.com/oauthplayground → ⚙️ → "Use your own OAuth credentials" → scope `https://www.googleapis.com/auth/blogger` → Authorize → Exchange for tokens → copy the **refresh token**.
6. Secrets: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `BLOGGER_BLOG_ID`.

## Reddit (manual, on purpose)
Reddit removes and shadow-bans accounts that auto-post affiliate or link content, and most subreddits ban self-promotion.
What works:
- Post as a real person, with 9 helpful comments for every 1 link of your own.
- Good subreddits: r/IndianSkincareAddicts, r/indianbeautyhauls, r/IndianFashionAddicts, r/delhi etc. **Read each sub's rules first.**
- Share the most useful posts (buying guides), not every deal. The tracker has a "Share manually" button per post with the title and a tagged link prefilled.

## Click tracking
Cloudflare dashboard → **Analytics & Logs → Web Analytics** → Add site → `dailydealsworldwide.shop` → automatic setup. It's free, cookie-less and needs no code. Filter by referrer or `utm_source` to compare Pinterest, Blogger, Reddit and Google.
Amazon conversions: Associates Central → Reports (you can create extra tracking IDs per platform later).
