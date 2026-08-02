# Decore Kuwait — Premium Bilingual Gypsum Decoration Website

Award-quality bilingual (English + Arabic, full RTL) website for a luxury gypsum
decoration company in Kuwait, with a complete admin panel. One Next.js project,
one Vercel deployment.

## Tech Stack

| Layer      | Choice                                                        |
| ---------- | ------------------------------------------------------------- |
| Framework  | Next.js 14 (App Router) + TypeScript — frontend, API & admin  |
| Styling    | Tailwind CSS (custom design tokens) + Framer Motion           |
| Database   | PostgreSQL on Supabase via **Prisma ORM only**                |
| Storage    | Supabase Storage (images / videos buckets)                    |
| Auth       | Custom JWT (httpOnly cookie) + bcrypt — no Supabase Auth      |
| i18n       | Route-based `/en` + `/ar`, full RTL, hreflang SEO             |
| Hosting    | Vercel (single deployment) + Supabase                         |

## Features

**Public site (EN/AR, RTL):** cinematic Ken-Burns hero slider, company intro,
8 services with detail pages, projects gallery with category filters, draggable
before/after slider, project timeline detail view, gallery with lightbox,
animated stat counters, testimonials, contact form, quote form with WhatsApp
handoff (data stored in DB + visitor redirected to WhatsApp with pre-filled
message), branded 404, preloader, floating WhatsApp button, sitemap + robots.

**Admin panel (`/admin`, JWT protected):** dashboard with stats + visitor count,
services/projects/gallery CRUD with image & video uploads, inquiries management
(contact + quote with type badges, status workflow), homepage content editor,
SEO settings, website settings, admin users (SUPER / STAFF roles enforced in UI
**and** API), activity logs.

**Runs without a database:** all public pages fall back to bundled bilingual
seed content if Supabase is not configured yet, so the site renders end-to-end
before you wire up the database.

## Local Setup

```bash
npm install
cp .env.example .env        # fill in your values (see below)
npm run placeholders        # optional — regenerates /public/seed/*.svg
npx prisma migrate deploy   # create tables (needs DATABASE_URL + DIRECT_URL)
npm run db:seed             # seed services, projects, settings, admins
npm run dev                 # http://localhost:3000 → redirects to /en
```

## Supabase Setup

1. Create a project at supabase.com → Settings → Database:
   - `DATABASE_URL` = pooled connection string (port 6543)
   - `DIRECT_URL`   = direct connection string (port 5432)
2. Storage → create two **public** buckets: `images`, `videos`
3. Settings → API → copy the **service role** key into `SUPABASE_SERVICE_ROLE_KEY`
4. Run migrations + seed (commands above).

## Default Admin Credentials

| Role        | Email              | Password   |
| ----------- | ------------------ | ---------- |
| Super Admin | `admin@example.com` | `Admin@123` |
| Staff Admin | `staff@example.com` | `Staff@123` |

> ⚠️ **Change these immediately after first login** (Admin → Users).

## Deploy to Vercel

1. Push this repo to GitHub and import it in Vercel (framework: Next.js).
2. Add all environment variables from `.env.example` (Production).
3. Build command `npm run build` runs `prisma generate` automatically.
4. Run `npx prisma migrate deploy` + `npm run db:seed` once against the
   production Supabase database (from your machine or CI).
5. Set `NEXT_PUBLIC_SITE_URL` to your final domain for correct sitemap/hreflang.

## Backups

- **Supabase scheduled backups:** Dashboard → Settings → Backups (Pro plan:
  daily automated; Free plan: weekly). Enable Point-in-Time Recovery if available.
- **Manual `pg_dump` cron example** (daily at 03:00, keeps 14 days):

```cron
0 3 * * * pg_dump "$DIRECT_URL" | gzip > /backups/decore-$(date +\%F).sql.gz && find /backups -name 'decore-*.sql.gz' -mtime +14 -delete
```

## Environment Variables

See `.env.example` — every variable is documented there:

- `DATABASE_URL`, `DIRECT_URL` — PostgreSQL (Supabase) via Prisma
- `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — storage uploads
- `SUPABASE_BUCKET_IMAGES`, `SUPABASE_BUCKET_VIDEOS` — bucket names
- `JWT_SECRET`, `JWT_EXPIRES_IN` — admin auth
- `NEXT_PUBLIC_SITE_URL` — SEO (sitemap, hreflang, canonical)
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — quote-form WhatsApp handoff fallback

## Project Structure

```
src/
  middleware.ts               locale redirect + /admin JWT guard
  app/(public)/[locale]/      bilingual public site (root layout: html lang/dir)
  app/(admin)/admin/          admin panel (own root layout)
  app/api/                    public + admin REST endpoints
  components/                 site + admin UI components
  lib/                        prisma, auth, data (DB + seed fallback), storage,
                              validations, rate-limit, visits, activity, whatsapp
  i18n/                       dictionaries (en.json / ar.json — identical keys)
prisma/                       schema, migrations, seed
scripts/generate-placeholders.ts
public/seed/                  local placeholder imagery (no hotlinks)
```

## Feature Checklist (final report)

| # | Feature | Status |
| - | ------- | ------ |
| 1 | Bilingual EN/AR public site, full RTL from first paint (`<html lang dir>` per locale) | ✅ tested working |
| 2 | Cinematic Ken-Burns hero slider (priority first slide, lazy rest, next/image) | ✅ tested working |
| 3 | 8 services + detail pages with design gallery and quote CTA | ✅ tested working |
| 4 | Projects with category filters, timeline detail view, prev/next navigation | ✅ tested working |
| 5 | Draggable before/after comparison slider (pointer + keyboard, RTL-safe) | ✅ tested working |
| 6 | Gallery with category tabs, accessible lightbox, IMAGE **and** VIDEO items | ✅ tested working |
| 7 | Animated stat counters, testimonials strip, why-choose-us cards | ✅ tested working |
| 8 | Promotional homepage banner (§4.6) — editable in Admin → Homepage | ✅ tested working |
| 9 | Signature arabesque texture on dark sections (hero, why-us, stats, banner, contact, footer) | ✅ tested working |
| 10 | Contact + quote forms → DB inquiry, WhatsApp handoff with pre-filled message | ✅ tested working |
| 11 | Branded bilingual 404 (catch-all `[...rest]`) with real HTTP 404 status | ✅ tested working |
| 12 | Soft-404 fixed: unknown service/project slugs return real HTTP 404 | ✅ tested working |
| 13 | Favicon: gold-on-charcoal "D" monogram (icon.svg + favicon.ico, 200 OK) | ✅ tested working |
| 14 | All public imagery via next/image (fill + sizes, SVG allowed, Supabase remotePatterns) | ✅ tested working |
| 15 | Admin dashboard on a fresh/empty database (serializable EmptyState icons) | ✅ tested working |
| 16 | Admin CRUD: services, projects, gallery, inquiries, homepage, SEO, settings, users | ✅ tested working |
| 17 | JWT admin auth, SUPER/STAFF roles enforced in UI **and** API, activity logs | ✅ tested working |
| 18 | Rate limiting + Zod validation on public form endpoints | ✅ tested working |
| 19 | Sitemap, robots, hreflang/canonical alternates, per-page SEO overrides | ✅ tested working |
| 20 | Public site renders end-to-end without a database (seed fallback) | ✅ tested working |

## Known Limitations

- **Seed-fallback mode without a DB:** public pages render from bundled seed
  content when the database is unreachable, but forms (contact/quote) and the
  entire admin panel require a live PostgreSQL database.
- **Video seed items are placeholders:** the two VIDEO gallery entries ship as
  tiny branded sample reels (`public/seed/gallery-video-*.mp4`). Replace them
  with real workshop footage uploaded to Supabase Storage.
- **Supabase buckets are not auto-created:** create the public `images` and
  `videos` buckets manually (Supabase → Storage) before uploads will work; the
  upload API answers 503 with a URL-paste fallback until then.
- **Lighthouse target ≥85** (performance/accessibility/best-practices/SEO on
  the public pages). The first hero slide is priority-loaded and every other
  image is lazy via next/image defaults; re-measure after adding real content.
- **Backups are manual on the free Supabase plan** — see the `pg_dump` cron
  example in the Backups section above.
