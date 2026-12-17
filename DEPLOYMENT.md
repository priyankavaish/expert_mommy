# Deploy Expert Mommy

Cloudflare Pages serves this Vite storefront and its same-origin API. D1 stores the shared catalogue, site images, admin data, and expiring login sessions. Customers enquire and confirm purchases on WhatsApp. The website does not process payments or automatically create orders.

## Publish

The Cloudflare Pages project is `expert-mommy-shop` and the production branch is `production/cloudflare`. The Wrangler configuration binds the production D1 database as `DB`. Use an authorized account before running deployment commands.

1. Run `npm ci`, `npm test`, and `npm run build`.
2. Run `npx wrangler pages deploy dist --project-name expert-mommy-shop --branch production/cloudflare`. This project uses Direct Upload, so a Git push alone does not deploy it.
3. For the initial admin setup, add an encrypted Production secret named `ADMIN_PASSWORD` under **Settings → Variables and Secrets** and deploy again. Use a unique password of at least 16 characters. Sign in at `/admin-login` with the email configured in `wrangler.jsonc`.
4. Verify the admin login and a catalogue change from a second browser. Then add `expertmommy.in` under **Custom domains** and complete nameserver setup at the registrar. Preserve any existing email DNS records before changing nameservers.

For a new database, apply `db/schema.sql` with `npx wrangler d1 execute DB --remote --file db/schema.sql` before deploying.

The deployed site uses a new shared database. Earlier product edits and images saved in a browser must be reapplied to the deployed catalogue. On the first run, the storefront retains the old browser's cart IDs, saves a separate local backup of the previous catalogue and images, and removes the legacy browser login data.

Use the Cloudflare Pages runtime for API testing. The plain Vite development server renders the storefront but does not serve the D1 API.

## Meta Pixel

Set the public build-time variable `VITE_META_PIXEL_ID` to the Pixel ID in `.env.local` for local builds or in the Cloudflare Pages build environment before building `dist`. `.env.example` contains the current Pixel ID. The value is included in client-side assets and is not a secret.

Meta Pixel is disabled unless `localStorage` contains `expertMommy_cookieConsent=accepted`; missing or any other value blocks the script and events. The app has no consent UI, so a consent manager must store the preference and dispatch `expertmommy:consent-change` on `window` after a choice. On withdrawal, store a non-`accepted` value and dispatch the same event. Testing from the browser console:

```js
localStorage.setItem('expertMommy_cookieConsent', 'accepted');
window.dispatchEvent(new Event('expertmommy:consent-change'));
```

### Verify with Meta

1. With the opt-in preference set, open the site and navigate between pages. In Meta Events Manager, open **Test Events** for this Pixel and confirm one `PageView` for each route.
2. Open a product detail page and confirm one `ViewContent` with the product ID, name, value, and `INR` currency.
3. Click a product enquiry and a custom WhatsApp enquiry. Confirm one `Contact` event for each click; product enquiries include product details. Confirm no `Purchase` event is sent.
4. Install the Meta Pixel Helper browser extension. With opt-in enabled, check the page for the expected Pixel ID and events. Without opt-in, confirm that no Meta Pixel is loaded and no events are sent.
5. Confirm WhatsApp still opens in a new tab after clicking an enquiry button.

## Checks

Run `npm ci`, `npm test`, and `npm run build` with Node.js 24. The API tests run against in-memory SQLite with a D1-compatible adapter. Run a smoke test on the deployed Pages URL after configuring the real D1 binding.

Each save accepts up to 12 MiB and 25 new images. The admin editor compresses uploads. D1 retains uploaded images and serves them through cacheable URLs.
