# Going live

Three accounts, about 25 minutes. Supabase holds the data, Vercel runs the site,
the domain points at Vercel last.

Nothing here needs a domain — you'll have a working URL at step 3.

---

## 1 · Supabase (the database)

1. **supabase.com** → sign up → **New project**.
   - Name: `nexovia`
   - Database password: generate one and save it. You won't need it day to day,
     but you can't recover it.
   - Region: **Europe (eu-central-1)** or **eu-west-2**. Nothing in Africa yet,
     and those two are the closest in practice from Nairobi.
2. **SQL Editor** → **New query** → paste all of `supabase/schema.sql` → **Run**.
   Creates the tables, the security rules and the image bucket.
3. New query again → paste `supabase/seed.sql` → **Run**.
   Loads your three laptops and the four ad slots.
4. **Authentication → Users → Add user** → your email and a password.
   Tick *Auto Confirm User* so you don't wait for an email.
   This is your admin login — the only one, until you add more.
5. **Project Settings → API**, keep this tab open. You need:
   - `Project URL`
   - the **Publishable key** — starts `sb_publishable_…`

> Supabase renamed these in late 2026. The old `anon` JWT (starting `eyJ…`) still
> works until early 2027; the publishable key is its replacement and does the same job.
> It's meant to be public — it ships in the browser either way. What protects your
> data is the row-level security in `schema.sql`: anyone can read products and create
> an order, only a signed-in user can change anything.
>
> **Secret keys** (`sb_secret_…`, and the old `service_role`) bypass all of that.
> They never go in this project.

---

## 2 · GitHub (the code)

```bash
# in the project folder
git remote add origin https://github.com/<you>/nexovia.git
git branch -M main
git push -u origin main
```

Create the repo on github.com first — empty, no README, it already has one.
Private is fine; Vercel can read private repos once you connect it.

---

## 3 · Vercel (the site)

1. **vercel.com** → **Continue with GitHub**.
2. **Add New → Project** → import `nexovia`.
3. Framework preset: **Next.js** (it detects this). Leave build settings alone.
4. **Environment Variables** — add both, before the first deploy:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | the Project URL from step 1.5 |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the publishable key from step 1.5 |

5. **Deploy**. Two or three minutes.

You now have `nexovia-xxxx.vercel.app`. Open `/admin`, sign in with the user you
made in step 1.4. The yellow demo banner should be gone — that's how you know
it's on the database.

**If the banner is still there**, the environment variables didn't take. Check
them under Settings → Environment Variables, then **Deployments → ⋯ → Redeploy**.
Next only reads `NEXT_PUBLIC_*` at build time, so a change needs a rebuild.

---

## 4 · The domain, once you have it

Buy it anywhere — Namecheap, Cloudflare, Truehost. Then:

1. Vercel → your project → **Settings → Domains** → add `nexovia.co.ke`.
2. Vercel shows you the records. Normally:

   | Type | Name | Value |
   |---|---|---|
   | `A` | `@` | `76.76.21.21` |
   | `CNAME` | `www` | `cname.vercel-dns.com` |

   Use whatever Vercel actually displays — those values do change.
3. Add them at your registrar. Propagation is usually minutes, up to 24 hours.
4. Vercel issues the HTTPS certificate on its own once DNS resolves.

A `.co.ke` is registered through a KENIC-accredited registrar. Truehost and
Safaricom's domain service are the usual ones locally; Cloudflare doesn't carry
`.co.ke`.

---

## Afterwards

- **Set the WhatsApp number.** `lib/cart.tsx`, top of the file:
  `const WHATSAPP = '2547XXXXXXXX'` — country code, no `+`, no spaces.
  Until then every WhatsApp link opens with no recipient.
- **Add prices** in the admin. No price means "Price on request".
- **Delete the sample products** once real stock is in — they're the ones with
  the yellow SAMPLE chip.
- **Images**: upload in the admin. They go to Supabase storage and are served
  from there. Square, on white, is what the card expects.

## Running it locally afterwards

```bash
cp .env.local.example .env.local   # paste the same two values
npm install && npm run dev
```

Leave `.env.local` out of git — `.gitignore` already does that.
