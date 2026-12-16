# Flipkart and Myntra links

The site supports three stores: `amazon` (default), `flipkart` and `myntra`.
Flipkart and Myntra stay **hidden** until they are set up in `src/site.config.ts`,
so nothing goes live without a working affiliate ID and its disclosure.

## How to join (India, checked December 2026)

| Store | Route | Notes |
|---|---|---|
| Flipkart | **Cuelinks** (recommended) or INRDeals / vCommission | Flipkart's own programme (affiliate.flipkart.com) is reported closed to new sign-ups. If you already have an old Flipkart affiliate ID, use it as `affid`. Flipkart's referral window is only **30 minutes** and rates are low in many categories. |
| Myntra | **Cuelinks** (recommended), vCommission, INRDeals or EarnKaro | Myntra's own Glam Clan affiliate feature is for creators on the Myntra app, not websites. Cuelinks lists Myntra at up to about 7.5% for new users and 3.75% for existing users, with a **1-day** cookie. |

One Cuelinks account covers both stores. Sign up at cuelinks.com as a publisher, add
`https://dailydealsworldwide.shop` as your channel (website), give your PAN, then join the
**Flipkart** and **Myntra** campaigns. Approval is usually same-day.

Network rules to follow (Cuelinks campaign pages): India traffic only; no Facebook ads, pop-ups
or Google Ads bidding on Flipkart/Myntra keywords; don't call links "cashback"; don't promote
Myntra on Telegram.

## Turning a store on

1. In Cuelinks, open the deep-link / link kit page and copy your deep-link format. It contains
   your channel ID and a place for the destination URL. Replace the destination with `{url}`.
2. Edit `src/site.config.ts`:

   ```ts
   export const FLIPKART = { affid: '', linkTemplate: '<your template with {url}>', network: 'Cuelinks' };
   export const MYNTRA   = { linkTemplate: '<your template with {url}>', network: 'Cuelinks' };
   ```

   Old direct Flipkart account instead? `FLIPKART = { affid: 'yourid', linkTemplate: '', network: '' }`.
   EarnKaro (no deep-link template)? Set only `network: 'EarnKaro'` and paste each EarnKaro
   short link on the deal as `link:`.
3. `npm run build`, open a post with a Flipkart/Myntra deal, click it, and check the network
   dashboard records the click. Then push.

The footer, `/disclosure/` and the privacy policy list each active store automatically.

## Writing deals

```yaml
deals:
  - title: "Roadster men's slim fit casual shirt"
    store: myntra
    search: "Roadster men casual shirt"
  - title: "Prestige Iris 750W mixer grinder"
    search: "Prestige Iris 750W mixer grinder"   # Amazon (default)
    also:
      - store: flipkart                           # adds an "Also on Flipkart" button
```

Same rules as Amazon: no invented product IDs, prices or ratings. Use `search:` unless the
product URL or price was checked live.
