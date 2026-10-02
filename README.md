# NourishGo 🌱

Kenya's surplus-food marketplace. Buyers rescue quality surplus meals, bread and produce at up to 70% off;
vendors turn waste into revenue; admins keep it safe.

**Stack:** Next.js 16 (App Router) · TypeScript · PostgreSQL + Drizzle ORM · Tailwind v4 · Paystack · Cloudinary · Docker · Nginx

## Quick start (Docker)

```bash
cp .env.example .env         # fill in secrets; set SEED_ENABLED=true for demo data
docker compose up --build -d # postgres → migrations → app (+ admin bootstrap, seed) → worker → nginx
open http://localhost        # via nginx (or http://localhost:3000 directly)
```

The Compose app and worker connect to the `postgres` service over Docker's internal network. Your local `.env` `DATABASE_URL` remains available for running the app directly on Windows. Compose exposes its database on `127.0.0.1:5433` by default (override with `POSTGRES_PORT`), avoiding a clash with a local PostgreSQL server on port 5432.

## Quick start (local)

```bash
npm install
cp .env.example .env               # point DATABASE_URL at your local Postgres
npx tsx scripts/migrate.ts         # apply ./drizzle migrations
npm run dev                        # boot tasks run automatically (env-gated)
```

## Scripts

| Command | What it does |
|---|---|
| `npx tsx scripts/migrate.ts` | Apply SQL migrations in `./drizzle` |
| `npx drizzle-kit generate --name <change>` | Create a new migration after editing `src/db/schema/*` |
| `npx tsx scripts/seed.ts` | Seed demo data (only if `SEED_ENABLED=true`) |
| `npx tsx scripts/bootstrap-super-admin.ts` | Create/repair super admin (only if `BOOTSTRAP_SUPER_ADMIN=true`) |
| `npx tsx scripts/worker.ts` | Background worker (reservation expiry) |
| `npm run audit:seo` | Audit rendered SEO metadata, routes, robots, sitemap, social image and 404 response |

## Demo accounts (after seeding)

| Role | Email | Password |
|---|---|---|
| Super admin | value of `SUPER_ADMIN_EMAIL` | value of `SUPER_ADMIN_PASSWORD` |
| Operations admin | ops@nourishgo.co.ke | Admin@12345 |
| Finance admin | finance@nourishgo.co.ke | Admin@12345 |
| Content moderator | moderator@nourishgo.co.ke | Admin@12345 |
| Vendor | mamaoliech@vendors.co.ke | Vendor@12345 |
| Pending vendor | tamu@vendors.co.ke | Vendor@12345 |
| Buyer | grace@example.com | Consumer@123 |

## Where things live

* Colours / theme → `src/shared/constants/theme.ts` (sampled from the logo: green `#0B5E2E`, orange `#F28C28`)
* Images & assets → `src/shared/constants/assets.ts`
* Every endpoint and page URL → `src/shared/constants/endpoints.ts`
* Roles → permissions → `src/shared/constants/permissions.ts`
* Sidebar menus (shared by all roles) → `src/shared/constants/navigation.ts`

See [`docs/architecture.md`](docs/architecture.md) for the layer rules and main flows.

## Environment and security

The hosted platform manages and may replace the hidden `.env` file. Use its Secrets panel for real credentials. For local work, run `./scripts/setup-env.sh`; it creates `.env.local` from the visible [`config/nourishgo.env.example`](config/nourishgo.env.example) and generates a random auth secret.

- [Environment and credentials guide](docs/environment.md)
- [Security model and production checklist](docs/security.md)

## Payments

Set `PAYSTACK_SECRET_KEY` and add the webhook URL `https://<your-domain>/api/payments/paystack/webhook`
in the Paystack dashboard. Without a key (and with `PAYMENT_ALLOW_SIMULATION=true`) checkout is simulated for demos.
