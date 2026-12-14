# Nexovia Technologies

Next.js 15 storefront with an admin for products, ad slots and orders.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000  — shop
                   # http://localhost:3000/admin — admin
```

Out of the box there's **no database**, so everything runs in **demo mode**:
the catalogue seeds from `lib/seed.ts` and your changes save to the browser's
own storage. Good for review; nothing is shared between devices or people.

## Connecting the database (Supabase)

1. Create a project at supabase.com (free tier is plenty).
2. SQL Editor → New query → paste all of `supabase/schema.sql` → Run.
   That creates the tables, the security rules and the image bucket.
3. Project Settings → API → copy the Project URL and the `anon` public key.
4. `cp .env.local.example .env.local` and paste both in.
5. Authentication → Users → Add user — that's your admin login.
6. Restart `npm run dev`. The yellow demo banner disappears; you're on the database.

Nothing else changes. Same screens, same code — `lib/db.ts` just switches backing.

## Deploying

Vercel, free tier: push to GitHub, import the repo, add the same two environment
variables, deploy. You get `your-project.vercel.app` immediately; point a domain
at it whenever you have one.

**Remove `output: 'export'` from `next.config.ts` before deploying with a database.**
Static export bakes the catalogue in at build time, so edits wouldn't appear until
the next build. Without it, Vercel server-renders and changes are live instantly.

## What's where

| | |
|---|---|
| Catalogue, promos, orders, image upload | `lib/db.ts` — one interface, Supabase or demo |
| Database schema and security rules | `supabase/schema.sql` |
| Seed catalogue for demo mode | `lib/seed.ts` |
| Shared shapes | `lib/types.ts` |
| Shop shell (nav, cart column, footer) | `components/ShopShell.tsx` |
| The one product card | `components/ProductCard.tsx` |
| Admin | `components/admin/` |
| Brand tokens, fonts, colours | top of `app/globals.css` |

## Pages

`/` storefront · `/category/laptops|phones|accessories/` · `/deals/` ·
`/new-arrivals/` · `/best-sellers/` · `/brands/` · `/about/` · `/admin/`

## Ad slots

Five positions: `feed-top`, `feed-mid`, `feed-bottom`, `rail`, `side`.
Manage them under **Ad slots** in the admin. Empty slots render nothing.

## Orders

Every WhatsApp enquiry is written to `orders` *before* the message is handed to
WhatsApp, so an abandoned handoff still leaves you a record. Statuses:
new → contacted → confirmed → fulfilled (or cancelled).

## Still to do

- Set `WHATSAPP` in `lib/cart.tsx` to the business number — links currently
  open with no recipient.
- Real prices. A product with no price shows "On request" and an enquiry button.
- Delete the sample products once real stock is in (admin → Products, or clear
  `SAMPLE` in `lib/seed.ts`).
