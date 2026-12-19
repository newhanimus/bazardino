# Bazardino

The friendly worldwide bazaar: pick your country, discover trending products, sell what you don't need, and read an honest AI review before you buy.

**Live site:** https://bazardino.com (hosted on Firebase Hosting, deployed automatically from `main`)

## What's inside

| File | What it does |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | The website (no build step). English, French and Arabic, 50 countries. |
| `config.js` | Your settings: put your Amazon Associates tracking IDs here. |
| `data/products.json` | Trending products and their honest AI reviews. |
| `data/listings.json` | Sellers' listings. Updated automatically, don't edit by hand unless removing something. |
| `.github/ISSUE_TEMPLATE/sell.yml` | The "Sell an item" form sellers fill in. |
| `.github/workflows/listings.yml` | Publishes or removes listings when you add a label. |
| `scripts/listing.mjs` | Turns a listing into site data and writes its AI buyer's check. |

## One-time setup

1. **Hosting:** `.github/workflows/deploy.yml` deploys every change to Firebase Hosting (project `bazardino-6d1c4`). It signs in with Workload Identity Federation, so no key or secret is stored; `scripts/setup-firebase.sh` is the one-time setup that was run in Cloud Shell.
2. **Turn on AI reviews for listings (optional):** Settings → Secrets and variables → Actions → New repository secret → Name `ANTHROPIC_API_KEY`, value: your key from console.anthropic.com. Without it, listings are published without the AI check.
3. **Earn from Amazon links:** once Amazon Associates approves you, open `config.js` and put your tracking ID next to each store, for example `"amazon.com": "yourname-20"`.

## How selling works

1. A seller taps **Sell an item** on the site. The form opens on GitHub with their details already filled in; they add photos and press Create.
2. You get a notification. Check the listing, then add the label **approved**.
3. The workflow publishes it on the site with an AI buyer's check and tells the seller it's live.
4. When it's sold, or if it breaks the rules, add the label **remove** and it's taken down.

Reports from the "Report a listing" link arrive as issues with the label **report**.
