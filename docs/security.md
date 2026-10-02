# NourishGo security model

## SQL injection

Application code never concatenates user input into SQL. All queries use Drizzle expressions such as `eq`, `ilike`, `and` and the tagged `sql` template; values become PostgreSQL parameters. There is no `sql.raw`, database string interpolation, `eval`, or direct user-authored SQL in the application.

The database is a second boundary: migrations add checks for positive prices, rescue price below original price, non-negative stock, available stock not exceeding total stock, valid pickup windows, positive order/payment amounts, valid ratings and strikes. Row locks (`FOR UPDATE`) prevent concurrent checkout overselling.

## Authentication and authorization

- Passwords use bcrypt with cost 11.
- Session cookies are `HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS and signed with HS256 using at least 32 bytes.
- If a managed preview strips `AUTH_SECRET`, a cryptographically random ephemeral secret is generated. That is secure, but sessions end on server restart. Production must configure a stable secret.
- Every cookie carries a session version which is checked against the user row. Logout and password reset increment it, immediately revoking all older cookies.
- Roles are re-read from PostgreSQL on every request; changing or suspending an account takes effect immediately.
- API routes check server-side permissions. Hidden buttons are never treated as authorization.
- Login, registration, password reset and bootstrap are rate-limited. Nginx provides a second edge limit.
- Password reset tokens are random 256-bit values; only SHA-256 hashes are stored. They are single-use and expire.

## HTTP and browser security

- Mutating browser requests must be same-origin (Origin and Sec-Fetch-Site check), in addition to SameSite cookies.
- Paystack webhooks are the only cross-origin write and authenticate with HMAC-SHA512.
- JSON bodies are limited to 256 KiB and must use `application/json`.
- CSP blocks plugins, arbitrary scripts, arbitrary image hosts, framing (when `FRAME_ANCESTORS` is configured), unexpected form targets and unknown network destinations.
- HSTS is enabled when built with an HTTPS production URL.
- Private, auth, admin, vendor and payment pages are `noindex`.
- API errors never expose SQL text, stack traces or provider secrets.
- Remote listing images are restricted to Cloudinary and Unsplash. Cloudinary signatures restrict uploads to image formats and a 2400px incoming transformation.

## Payments and stock

- The server calculates totals; the browser never supplies an authoritative price.
- Paystack verification checks status and exact amount before confirming an order.
- Confirmation is idempotent and safe if redirect and webhook race.
- Listing and reservation rows are locked inside transactions.
- Unpaid holds expire and stock is restored, capped at the vendor's listed total.

## Operational requirements before production

1. Configure a strong stable `AUTH_SECRET`, real super-admin password and HTTPS `APP_URL`.
2. Set `BOOTSTRAP_SUPER_ADMIN=false`, `SEED_ENABLED=false`, `PAYMENT_ALLOW_SIMULATION=false` after setup.
3. Use least-privilege PostgreSQL credentials; do not run the app as a database superuser.
4. Configure SMTP, Cloudinary and Paystack through the deployment secret manager.
5. Put Postgres on a private network; do not expose port 5432 publicly.
6. Enable automated encrypted backups and test restoration.
7. Send logs and alerts to a monitored service; rotate provider keys periodically.
8. Run `npm audit --omit=dev` and dependency updates in CI.
9. Arrange an external penetration test before handling significant payment volume.

No system can honestly claim to be unhackable. These controls substantially reduce the common risks, but security also depends on deployment, secret management, staff access and ongoing updates.
