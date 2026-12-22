# Elhai Enterprise: company website + online shop

A complete website for selling solar inverters, lithium batteries, solar panels and energy-storage systems in Nigeria. One app includes:

- **Company website**: home, about, solutions (homes, business, mini-grid), projects, partners/dealer programme, dealer locator, downloads, blog, FAQs, contact, privacy/terms/cookies
- **Online shop**: catalogue with search and filters, product pages with specifications, cart, checkout, bank-transfer and optional Paystack card payment, order tracking
- **Solar calculator**: visitors pick appliances and get a recommended inverter, battery and panel size, matched to products they can add to the cart in one click
- **Lead capture**: quote requests (with load-list upload), contact form, dealer applications, calculator results and newsletter, plus WhatsApp everywhere
- **Admin dashboard** at `/admin`: products, prices, stock, orders, leads (CSV export), blog, projects, downloads, dealers, subscribers, site settings, users with roles, two-factor sign-in and an activity log, plus the homepage, solution and FAQ text (Website content)
- **SEO built in**: page titles and descriptions, Google structured data (Organization, Product with price and stock, Breadcrumbs, FAQ, Article), XML sitemap, robots.txt, social share images, RSS feed, clean URLs, fast mobile pages

Built with Next.js 16, React 19 and Postgres (Neon on Vercel). Uploads go to Vercel Blob on Vercel, or to local disk when self-hosted.

---

## 1. Run it on your computer

You need **Node.js 20.9+** and a Postgres database. The easiest option is a free Neon database (neon.tech); you can use a separate "dev" branch of your live database.

```bash
npm install
cp .env.example .env        # fill in DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD
npm run dev
```

Open http://localhost:3000 for the website and http://localhost:3000/admin for the dashboard. On first start, the tables are created automatically and filled with starter content: 15 sample products, 5 categories and 5 blog guides. Without `BLOB_READ_WRITE_TOKEN`, uploads are saved to `data/uploads` on your computer.

## 2. Before you go live: content checklist

The dashboard shows a **launch checklist** on its first screen. In short:

1. **Site settings** (admin → Site settings): phone, WhatsApp number, emails, address, company bank account, social links. Every WhatsApp button and the footer update automatically.
2. **Products**: the starter products are **sample data**, marked with an amber "sample data" label. For each one:
   - Check the specifications, price and warranty against the manufacturer's datasheet.
   - Add real photos and the brand.
   - Untick "Sample data".
   - Delete or hide any product you don't sell.
3. **Confirm the brand identity**: the exact legal business name, and whether the site sells as an authorised distributor of a manufacturer, before you publish brand names.
4. **Legal pages**: privacy, terms and cookies are written with the Nigeria Data Protection Act in mind. Have a lawyer review them.
5. **Projects and dealers**: these show friendly "coming soon" messages until you add genuine installations and verified partners.
6. **Photos**: the solution and About photos currently load from Unsplash. Upload your own installation photos under admin → Website content when you have them. Product photos are uploaded in the admin.

## 3. Put it online (hosting)

### On Vercel (recommended)

1. **Database:** Vercel project → **Storage** → **Create Database** → **Neon (Postgres)** → connect it to the project. Vercel adds `DATABASE_URL` automatically.
2. **File uploads:** **Storage** → **Create** → **Blob** → connect it to the project. Vercel adds `BLOB_READ_WRITE_TOKEN`.
3. **Settings → Environment Variables:** add `NEXT_PUBLIC_SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SESSION_SECRET`, plus email, Paystack and analytics keys when you have them.
4. **Deployments → Redeploy.** Tables and starter content are created on the first visit.
5. **Plan:** Vercel's free Hobby plan is for non-commercial use. A shop should be on **Pro**.

On Vercel, everything sent in one save is limited to about 4 MB. Large photos are made smaller in the browser automatically; compress large PDFs yourself, or paste a link to them.

### On Railway

Add a **Postgres** database to the project. Then set `DATABASE_URL=${{Postgres.DATABASE_URL}}` on the website service. For uploads, either connect Vercel Blob (set `BLOB_READ_WRITE_TOKEN`), or attach a Volume at `/app/data` and set `RAILWAY_RUN_UID=0`.

### On your own server (VPS) with Docker

```bash
cp .env.example .env     # fill in the values (DATABASE_URL is set by docker-compose)
docker compose up -d --build
```

This starts the website and its own Postgres database. Put Caddy in front for HTTPS:

```
www.your-domain.com {
  reverse_proxy localhost:3000
}
```

## 4. Settings explained (`.env`)

| Setting | What it does |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your live address, e.g. `https://www.elhaienterprise.com`. Needed for Google, emails and payments. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Creates the first admin account if none exists. |
| `SESSION_SECRET` | Optional long random text for sign-in security. |
| `RESEND_API_KEY`, `MAIL_FROM`, `SALES_EMAIL` | Email alerts for every lead and order, plus confirmation emails to customers. Sign up at resend.com and verify your domain. |
| `PAYSTACK_SECRET_KEY` | Turns on "Pay online with Paystack" at checkout. Start with the `sk_test_` key, then switch to live. In the Paystack dashboard, set the webhook URL to `https://your-domain/api/payments/paystack/webhook`. |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID (G-XXXX). Loads only after a visitor accepts cookies. |
| `GOOGLE_SITE_VERIFICATION` | The code from Google Search Console's "HTML tag" method. |
| `NEXT_PUBLIC_META_PIXEL_ID` | Facebook/Instagram ads tracking (only after cookie consent). |
| `DATABASE_URL` | Postgres connection string (set automatically by Vercel's Neon integration). |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob storage for uploads (set automatically when you connect a Blob store). |
| `CRON_SECRET` | Turns on the daily database backup (see Backups). Long random text. |
| `UPLOAD_DIR` | Only when not using Blob: where uploads are stored on disk. |

Settings that start with `NEXT_PUBLIC_` are built into the pages, so rebuild after changing them.

## 5. After launch: SEO steps

1. In **Google Search Console**:
   - Add the site.
   - Verify it with `GOOGLE_SITE_VERIFICATION`.
   - Submit `https://your-domain/sitemap.xml`.
2. Create a **Google Business Profile** with the same name, address and phone as the website.
3. Publish a guide in **Blog & news** every 2–4 weeks. Topics people search for are listed in the project brief, such as "5kW inverter price Nigeria" or "lithium battery Nigeria".
4. Add real **project case studies** with photos. They build trust and rank for local searches.
5. Keep product prices and stock up to date. Google shows them in search results.

## 6. Backups

- **Neon** keeps automatic point-in-time history, so you can restore the database to any moment in the recent past from the Neon console.
- **Daily backup on Vercel:** set `CRON_SECRET` (any long random text, 32+ characters) in the project's environment variables and redeploy. Every night the site saves a copy of the database to `backups/` in your private Vercel Blob store and keeps the last 14 days. Passwords and sign-in secrets are left out, so staff accounts must be created again after a restore.
- For your own copy: `DATABASE_URL=... npm run backup` exports every table to `backups/elhai-<date>.json`. Keep it somewhere off-site.
- Files in Vercel Blob stay in Vercel. Download important ones (datasheets, photos) occasionally.

## 7. Security in place

- Passwords hashed with scrypt
- Signed, HTTP-only admin sessions
- Optional two-factor sign-in (authenticator app)
- Administrator and editor roles
- Sign-in rate limiting shared by all servers, and an activity log
- Spam traps and rate limits on every public form
- Uploads checked by real file type
- Customer attachments private to staff
- Prices always recalculated on the server, so customers can't change what they pay
- Paystack payments verified directly with Paystack and the webhook signature checked
- Security headers including HSTS
- Analytics only after consent

## 8. Where things are (for developers)

```
src/app/(site)/      public website and shop pages
src/app/admin/       dashboard pages and server actions (actions.ts)
src/app/api/         backend API: enquiries, orders, products, newsletter, payments, health
src/lib/             database (db.ts, seed.ts), queries (data.ts), orders and payments (commerce.ts), auth, email, uploads
src/components/      shared UI (header, footer, cart, product cards, calculator, forms)
src/styles/          site.css (page layouts), motion.css (look, animation, page transitions), admin.css
public/brand/        logo files: SVG symbol, PNG logo for light and dark backgrounds, app icons
```

Useful commands: `npm run lint`, `npm run typecheck`, `npm run build`.

API overview: `GET /api` lists all endpoints. `GET /api/health` is for uptime monitoring.

## 9. Ideas for phase 2

- Dealer login with trade prices and stock
- Delivery fees calculated by state
- SMS or WhatsApp Business API alerts
- Installer training registration
- Support tickets
- Additional languages (Hausa, Yoruba, Igbo)
- CRM or inventory integration
