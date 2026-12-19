# Bazardino

The friendly worldwide bazaar: pick your country, discover trending products, sell what you don't need, and read an honest AI review before you buy.

**Live site:** https://bazardino.com (hosted on Firebase Hosting, deployed automatically from `main`)

## What's inside

| File | What it does |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | The website (no build step). English, French and Arabic, 50 countries. |
| `config.js` | Your settings: put your Amazon Associates tracking IDs here. |
| `data/products.json` | Trending products and their AI-written sales copy. |
| `sell.js` | The AI sell flow (Firebase Auth, Firestore, App Check, AI Logic). |

## One-time setup

1. **Hosting:** `.github/workflows/deploy.yml` deploys every change to Firebase Hosting (project `bazardino-6d1c4`). It signs in with Workload Identity Federation, so no key or secret is stored; `scripts/setup-firebase.sh` is the one-time setup that was run in Cloud Shell.
2. **Turn on AI reviews for listings (optional):** Settings → Secrets and variables → Actions → New repository secret → Name `ANTHROPIC_API_KEY`, value: your key from console.anthropic.com. Without it, listings are published without the AI check.
3. **Earn from Amazon links:** once Amazon Associates approves you, open `config.js` and put your tracking ID next to each store, for example `"amazon.com": "yourname-20"`.

## How selling works

1. A seller taps **Sell an item**, signs in with Google and describes the item in one sentence (plus up to 3 photos).
2. Gemini (Firebase AI Logic) writes the title, description, highlights, category and price, and refuses prohibited items.
3. The seller checks it and publishes. The listing is stored in Firestore and appears on the site at once.
4. Sellers remove their own listings from "My listings"; you can remove any listing from the dashboard at /admin.
