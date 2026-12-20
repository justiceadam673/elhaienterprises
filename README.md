# Elhai Energy: company website + online shop

A complete website for selling solar inverters, lithium batteries, solar panels and energy-storage systems in Nigeria. One app includes:

- **Company website**: home, about, solutions (homes, business, mini-grid), projects, partners/dealer programme, dealer locator, downloads, blog, FAQs, contact, privacy/terms/cookies
- **Online shop**: catalogue with search and filters, product pages with specifications, cart, checkout, bank-transfer and optional Paystack card payment, order tracking
- **Solar calculator**: visitors pick appliances and get a recommended inverter, battery and panel size, matched to products they can add to the cart in one click
- **Lead capture**: quote requests (with load-list upload), contact form, dealer applications, calculator results and newsletter, plus WhatsApp everywhere
- **Admin dashboard** at `/admin`: products, prices, stock, orders, leads (CSV export), blog, projects, downloads, dealers, subscribers, site settings, users with roles, two-factor sign-in and an activity log
- **SEO built in**: page titles and descriptions, Google structured data (Organization, Product with price and stock, Breadcrumbs, FAQ, Article), XML sitemap, robots.txt, social share images, RSS feed, clean URLs, fast mobile pages

Built with Next.js 16, React 19 and a built-in SQLite database (no separate database server needed).

---

## 1. Run it on your computer

You need **Node.js 22.13 or newer** (https://nodejs.org).

```bash
npm install
cp .env.example .env        # then open .env and fill in at least ADMIN_EMAIL and ADMIN_PASSWORD
npm run dev
```

Open http://localhost:3000 for the website and http://localhost:3000/admin for the dashboard.

On first start, the database is created automatically in `data/elhai.db` and filled with starter content:

- 15 sample products
- 5 categories
- 5 blog guides

If you don't set `ADMIN_EMAIL`/`ADMIN_PASSWORD`, `/admin` asks you to create the first administrator. That page works only once.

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
6. **Photos**: the hero and solution images currently load from Unsplash. Replace them with your own installation photos when you have them. Product photos are uploaded in the admin.

## 3. Put it online (hosting)

The database is a file, so the site needs a server with a **persistent disk**. Good options:

- **A VPS** (DigitalOcean, Hetzner, Contabo, AWS Lightsail, or a Nigerian host such as Whogohost or Qservers VPS) running Docker
- **Railway**, **Render** (with a disk) or **Fly.io** (with a volume)

*Not* plain Vercel or Netlify: their servers forget files between requests.

### On Railway

1. Push the project to GitHub, then in Railway choose **New Project → Deploy from GitHub repo**. Railway reads `railway.json` and builds with the `Dockerfile`.
2. Attach a **Volume** to the service with mount path **`/app/data`**.
3. Add the variables from `.env.example`, plus **`RAILWAY_RUN_UID=0`**. Railway mounts volumes as root, and this lets the app write to it.
4. **Settings → Networking → Generate Domain** to test, then add your custom domain.

### With Docker (recommended)

```bash
cp .env.example .env    # fill in the values
docker compose up -d --build
```

The site runs on port 3000. Put it behind a web server with HTTPS: Caddy is the simplest because it gets the SSL certificate automatically. An example `Caddyfile`:

```
www.your-domain.com {
  reverse_proxy localhost:3000
}
```

Database and uploads are kept in the `elhai-data` Docker volume.

### Without Docker

```bash
npm ci
npm run build
npm start          # keep it running with pm2 or systemd
```

## 4. Settings explained (`.env`)

| Setting | What it does |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your live address, e.g. `https://www.elhaienergy.com`. Needed for Google, emails and payments. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Creates the first admin account if none exists. |
| `SESSION_SECRET` | Optional long random text for sign-in security. |
| `RESEND_API_KEY`, `MAIL_FROM`, `SALES_EMAIL` | Email alerts for every lead and order, plus confirmation emails to customers. Sign up at resend.com and verify your domain. |
| `PAYSTACK_SECRET_KEY` | Turns on "Pay online with Paystack" at checkout. Start with the `sk_test_` key, then switch to live. In the Paystack dashboard, set the webhook URL to `https://your-domain/api/payments/paystack/webhook`. |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID (G-XXXX). Loads only after a visitor accepts cookies. |
| `GOOGLE_SITE_VERIFICATION` | The code from Google Search Console's "HTML tag" method. |
| `NEXT_PUBLIC_META_PIXEL_ID` | Facebook/Instagram ads tracking (only after cookie consent). |
| `DATABASE_PATH`, `UPLOAD_DIR` | Where data is stored, if not `./data`. |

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

```bash
npm run backup        # writes backups/elhai-YYYY-MM-DD-HHMM.db and keeps the last 30
```

Run it daily, for example with cron: `0 2 * * * cd /app && npm run backup`. Also copy the `data/uploads` folder, and store backups off the server.

## 7. Security in place

- Passwords hashed with scrypt
- Signed, HTTP-only admin sessions
- Optional two-factor sign-in (authenticator app)
- Administrator and editor roles
- Sign-in rate limiting and an activity log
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
src/styles/          site.css and admin.css (globals.css holds the original homepage design)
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
