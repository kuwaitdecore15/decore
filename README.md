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
