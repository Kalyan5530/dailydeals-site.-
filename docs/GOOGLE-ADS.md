# Google Ads test campaign (₹250/day, 7 days)

A small Search test that sends Indian buyers to our own guides, never straight to Amazon.
Total risk: about ₹1,750 for the week.

## Amazon Associates rules (breaking these can close the account)

- **Never bid on "Amazon"** or any misspelling or variation (amazon.in, amzn, amazn, amazone, prime...). They are all campaign negatives below.
- **Never put "Amazon" in ad text** or the display path.
- **Never use an Amazon URL as the ad's final URL.** Ads go to dailydealsworldwide.shop only.

## Step 0: one-time site setup (about 10 minutes)

1. **Second Amazon tracking ID.** In Associates Central, open your account menu, then *Manage Tracking IDs*, then *Add tracking ID*. Create one like `dailydealads-21`.
   Visitors who come from an ad get this ID for 24 hours, so the Associates *Earnings* report shows exactly what the ads earned. This is the real profit number.
2. **Conversion action** (Google Ads):
   *Goals* → *Conversions* → *Summary* → **+ New conversion action** → **Website** → enter `dailydealsworldwide.shop` → *Scan* → **+ Add a conversion action manually**:
   | Field | Value |
   | --- | --- |
   | Goal and action optimisation | **Outbound click** |
   | Conversion name | `Amazon outbound click` |
   | Value | **Don't use a value** |
   | Count | **One** |
   | Click-through conversion window | 30 days (default) |
   | Attribution | Data-driven (default) |
   Save, then choose **Use Google tag** → **Install the tag yourself**. Copy:
   - the tag ID, `AW-XXXXXXXXXX`
   - the label from the event snippet: in `send_to: 'AW-XXXXXXXXXX/AbC123xyz'` the label is `AbC123xyz`.
3. **Paste into `src/site.config.ts`**, commit to `main` (Cloudflare rebuilds in about a minute):
   ```ts
   export const GOOGLE_ADS = {
     id: 'AW-XXXXXXXXXX',
     amazonClickLabel: 'AbC123xyz',
     adsAmazonTag: 'dailydealads-21',
   };
   ```
   The site then loads the Google tag, fires the conversion on every click to amazon.in, swaps in the ads tracking ID for ad visitors, and shows a Google Ads line in the privacy policy.
4. **Check it:** open `https://dailydealsworldwide.shop/blog/best-air-fryers-under-5000/?gclid=test`, hover a *Check price* button: the link should end in `tag=dailydealads-21`. In Google Ads, the conversion status turns from *Unverified* to *Recording conversions* within a day of the first real click.

## Step 1: campaign

*Campaigns* → **+** → **New campaign**.

| Setting | Value |
| --- | --- |
| Objective | **Website traffic** |
| Campaign type | **Search** |
| Ways to reach your goal | Website: `https://dailydealsworldwide.shop` |
| Campaign name | `DD - Search - Test - Dec26` |
| Bidding | **Maximise clicks**, tick *Set a maximum cost per click bid limit*: **₹10** |
| Networks | **Untick** Google Search Partners. **Untick** Display Network |
| Locations | **India**. Under *Location options* choose **Presence: people in or regularly in your included locations** |
| Languages | **English**, **Hindi** |
| Audience segments | none (leave in Observation if offered) |
| AI Max for Search / broad match | **Off** |
| Automatically created assets / text customisation | **Off** |
| Final URL expansion | **Off** (otherwise Google may send clicks to random pages) |
| Ad schedule | All day for week 1 (look at hours after day 7) |
| Start / end date | Today → **end date 7 days later** (safety stop) |
| Budget | **₹250 per day** (Google can spend up to 2× on a single day, the monthly cap still averages out) |

After the campaign exists: *Settings* → *Recommendations* → **Auto-apply → turn everything off**.

## Step 2: ad groups and keywords

Use **phrase match** `"..."` and **exact match** `[...]` only. No broad match.

### Ad group A: `Air fryer under 5000`
Final URL: `https://dailydealsworldwide.shop/blog/best-air-fryers-under-5000/`

```
"best air fryer under 5000"
[best air fryer under 5000]
"air fryer under 5000"
[air fryer under 5000]
"best air fryer in india"
"best air fryer for indian cooking"
"4.5 litre air fryer"
"air fryer for family of 4"
"which air fryer to buy"
```

### Ad group B: `Cabin trolley bags`
Final URL: `https://dailydealsworldwide.shop/blog/best-cabin-trolley-bags/`

```
"best cabin trolley bag"
[best cabin trolley bag]
"cabin size trolley bag"
"7 kg cabin bag"
"best cabin luggage"
"cabin bag for flight"
"55 cm cabin trolley"
"lightweight cabin trolley"
```

Not advertised on purpose: kitchen gadgets under ₹999 and skincare under ₹500. The basket is too small: commission per sale is a few rupees, below one click's cost.

## Step 3: campaign negative keywords

*Keywords* → *Negative keywords* → **+** → *Add negative keywords or create new list* → **Campaign**. Paste (broad-match negatives, one per line):

```
amazon
amazon.in
amazonin
amzon
amazn
amazone
amozon
amzn
prime
flipkart
meesho
myntra
croma
reliance digital
olx
used
second hand
repair
service centre
service center
customer care
helpline
manual
how to use
how to clean
recipe
recipes
spare
parts
replacement basket
wholesale
dealer
distributor
job
jobs
pdf
free
diy
rent
```

Save it as a list named `Always negative` so you can reuse it on future campaigns.

## Step 4: responsive search ads (one per ad group)

Headlines: max 30 characters. Descriptions: max 90. Display path: `dailydealsworldwide.shop/Air-Fryer/Guide` and `/Cabin-Bags/Guide`.

### Ad group A (air fryers)
Headlines
1. Best Air Fryers Under ₹5000 *(pin to position 1)*
2. Air Fryer Buying Guide 2026
3. Right Size for Your Family
4. Compare 2L to 6L Air Fryers
5. Crispy Snacks, Less Oil
6. Honest Picks, No Hype
7. Check Today's Prices
8. Wattage and Socket Tips
9. Paneer Tikka to French Fries
10. Updated Picks for 2026
11. Find Your Air Fryer Fast
12. Budget Air Fryer Picks

Descriptions
1. Our guide to air fryers under ₹5,000: pick the right size, wattage and features.
2. Compare basket sizes for 1–2, 3–4 and 5+ people, then check today's prices.
3. Cook fries, tikki and tikka with a spoon of oil. See our picks for Indian kitchens.
4. Independent picks, updated for 2026. Read the guide before you buy.

### Ad group B (cabin bags)
Headlines
1. Best Cabin Trolley Bags *(pin to position 1)*
2. Fits 7 kg Cabin Limits
3. 55 cm Cabin Bag Picks
4. Light Hard-Shell Trolleys
5. Avoid Extra Baggage Fees
6. Budget to Premium Picks
7. Cabin Bag Buying Guide
8. 8-Wheel Spinner Trolleys
9. Check Today's Prices
10. Updated Picks for 2026

Descriptions
1. Cabin trolley bags that fit common Indian airline hand-baggage size rules.
2. Compare weight, wheels, locks and warranty, then check today's prices.
3. Hard-shell, soft-sided and backpack picks for every budget. Read before you fly.
4. Independent picks, updated for 2026. Always check your airline's latest rules.

### Assets (campaign level)
- **Sitelinks:** `Air Fryer Guide` → air fryer post, `Cabin Bag Guide` → cabin bag post, `Home & Kitchen Deals` → `/category/home-kitchen/`, `Luggage Deals` → `/category/luggage/`
- **Callouts:** `Updated for 2026`, `Independent Picks`, `Prices in ₹`, `Indian Kitchens & Flights`
- Skip call and lead-form assets.

## Step 5: the 7-day stop / scale rule

Columns to add in the *Keywords* and *Search terms* views: Clicks, Avg. CPC, CTR, Cost, Conversions (outbound clicks), Conv. rate.

**Daily (5 minutes):** open *Insights and reports* → *Search terms*. Add anything irrelevant as a campaign negative.

| Check | When | Rule |
| --- | --- | --- |
| Ads approved | Day 1 | If "Insufficient original content" or "Destination requirements" shows, appeal once and tell Claude; the guide may need more text |
| Keyword with **30+ clicks and 0 outbound clicks** | Any day | Pause the keyword |
| CTR below 2% | Day 3 | Rewrite headlines 2–6 |
| Outbound-click rate (Conv. rate) below 20% | Day 3 | The page isn't convincing: improve the guide before spending more |
| **Final call** | Day 8, after Associates updates | Compare **ads tracking ID earnings** with **total spend** |

Day-8 decision (use *Reports → Earnings*, filter tracking ID `dailydealads-21`; Amazon reports lag 1–2 days, so wait until day 9 for a full picture):

- **Earnings < 50% of spend:** stop. Paid search doesn't pay for this niche yet; put the money into SEO content instead.
- **50–100% of spend:** keep only keywords with outbound clicks, lower max CPC to ₹7, run one more week.
- **Earnings > 100% of spend:** profitable. Raise the budget by 20% every 3–4 days, add one ad group per new high-ticket guide (₹2,000+ products).

Break-even CPC (to sanity-check any keyword):
`max CPC ≈ outbound-click rate × Amazon buy rate × average order ₹ × commission %`
Example: 40% × 5% × ₹4,000 × 4% ≈ **₹3.20**. Check your actual category rates in the [Associates fee schedule](https://affiliate-program.amazon.in/welcome/compensation) and plug them in. If real CPCs are 2–3× this number, expect to lose money unless conversion improves.

## Turning it off

Set `id: ''` in `GOOGLE_ADS` and commit. The tag, the tracking-ID swap and the privacy-policy line all disappear.
