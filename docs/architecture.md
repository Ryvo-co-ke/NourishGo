# NourishGo architecture

## How the layers fit together

```
app/ (pages + API routes)  →  modules/ (use cases)  →  domain/ (business rules)
                                     ↓
                         infrastructure/ (DB, Paystack, Cloudinary, auth)
```

| Layer | What goes here | What it must not do |
|---|---|---|
| `src/domain` | Business rules: pricing policy (≥30% off), pickup windows, reservation state machine, vendor lifecycle, impact maths, payment/media **ports** (interfaces). | Import Next.js, Drizzle, fetch, env. |
| `src/modules` | Use cases per bounded context: `auth`, `vendor`, `listing`, `reservation`, `payment`, `media`, `impact`, `admin`, `audit`, `system`. Each exposes a public `index.ts`. | Contain SQL or HTTP details. |
| `src/infrastructure` | Adapters: Drizzle repositories, `PaystackGateway`, `SimulatedGateway`, `CloudinaryStorage`, JWT session cookie, bcrypt, seed data. | Contain business decisions. |
| `src/app` | Thin pages and route handlers: parse input (zod), check permission, call a module, render. | Contain business rules or SQL. |
| `src/shared` | Single sources of truth: `constants/theme.ts` (colours), `constants/assets.ts` (images), `constants/endpoints.ts` (every API + page URL), `constants/permissions.ts` (RBAC), `constants/navigation.ts` (sidebar catalogue), `config/env.ts` (validated env), errors, logger, http helpers. | — |

## Roles and permissions (RBAC)

One `users` table. `role` = `consumer | vendor | admin`; admins also have an `admin_role`
(`super_admin`, `operations_admin`, `finance_admin`, `content_moderator`).
Roles map to **permissions** in `permissions.ts`. Everything checks permissions, never role names:

* API: `requirePermission(PERMISSIONS.reviewVendors)`
* Pages: `guardPage(PERMISSIONS.viewPayments)`
* Sidebar: one `Sidebar` component; `filterNav(catalogue, user.permissions)` decides what shows.

So a content moderator, a finance admin and the super admin all use the **same** console with different menus and access.

## Key flows

**Reserve → pay → collect**
1. `POST /api/reservations` locks the listing row (`SELECT … FOR UPDATE`), checks `assertReservable`, decrements stock, creates a `pending_payment` reservation with a 15-min hold.
2. `paymentService.initialize` creates a `payments` row and calls the `PaymentGateway` (Paystack or simulated).
3. Paystack redirects to `/payment/callback` **and** calls `/api/payments/paystack/webhook` (HMAC-SHA512 verified). Both call the idempotent `paymentService.confirm`, which verifies the amount server-side.
4. Vendor enters the buyer's pickup code at `/vendor/scan` → `collected`.
5. The worker expires unpaid holds and missed pickups, returning stock.

**Images** – browser asks `/api/uploads/sign` for a signature, uploads straight to Cloudinary, then sends only `{url, publicId}` to our API. Deleting a listing/image also destroys the Cloudinary asset.

## Environment-controlled operations

| Flag | Effect |
|---|---|
| `BOOTSTRAP_SUPER_ADMIN=true` | On boot (and via `POST /api/admin/system/bootstrap` with the env credentials) create/repair the super admin from `SUPER_ADMIN_*`. |
| `SEED_ENABLED=true` | On boot, load demo data once (skips if present). |
| `SEED_RESET_DATABASE=true` | Wipe everything before seeding. Never in production. |
| `PAYSTACK_SECRET_KEY` empty + `PAYMENT_ALLOW_SIMULATION=true` | Payments are simulated (demo). |
| `INLINE_WORKER=true` | Run the expiry worker inside the web process. |

Boot tasks run from `src/instrumentation.ts`.

## Adding a new bounded context

1. Put rules in `src/domain/<context>/`.
2. Add tables to `src/db/schema/<context>.ts` and export from `schema/index.ts`; run `npx drizzle-kit generate`.
3. Add a repository in `infrastructure/persistence/drizzle/repositories/`.
4. Add `src/modules/<context>/` with contracts (zod + DTOs) and a service.
5. Add endpoints to `shared/constants/endpoints.ts`, then thin routes in `src/app/api/`.
6. If it needs a menu entry, add a permission and a `NavItem` – the sidebar picks it up.
