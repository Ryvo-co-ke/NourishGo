# Environment files and credentials

Files beginning with `.` are hidden by default on Linux/macOS and by many project explorers. Enable **Show hidden files** to see `.env`.

In the hosted preview, the platform owns `.env` and may replace it with only `DATABASE_URL` each time the runtime boots. That is expected. Put real secrets in the platform's **Secrets / Environment variables** panel, not in source control.

For local development:

```bash
./scripts/setup-env.sh
```

That copies the visible `config/nourishgo.env.example` to `.env.local`, generates a random 48-byte `AUTH_SECRET`, and locks the file permissions. Next.js loads `.env.local` automatically. The file is ignored by Git.

For production, set `APP_URL` and `NEXT_PUBLIC_APP_URL` to the canonical public origin (currently `https://nourishgo.ryvo.co.ke`) and provide the required GA4 Measurement ID (format `G-XXXXXXXXXX`) as `GOOGLE_ANALYTICS_ID` in `.env` or the deployment platform's runtime environment. Docker Compose requires and passes this value to the app container, and refuses to start if it is missing. It is deliberately not a `NEXT_PUBLIC_*` variable: the app reads it at runtime through `/api/analytics/config`, so the image does not need to be rebuilt when the ID changes. For deployments outside Compose, inject the same variable into the app container; the analytics configuration endpoint returns an error rather than silently disabling tracking if the ID is absent. Set `GOOGLE_SITE_VERIFICATION` only to the verification token issued for this site; leave it empty until one is available.

Run `npm run audit:seo` against a running app to check rendered public-page metadata, private-route handling, filtered Explore canonicalization, social image availability, robots, sitemap, JSON-LD, and 404 behavior. Set `SEO_AUDIT_BASE_URL` when the app is listening on a non-default origin.

Cloudinary can be configured with a single `CLOUDINARY_URL` from the Cloudinary dashboard and an optional `CLOUDINARY_FOLDER` (defaults to `nourishgo`). Keep the URL private: it contains the API key and secret. Rotating the Cloudinary API secret invalidates credentials previously shared or exposed.

Demo credentials are documented at the bottom of `config/nourishgo.env.example`. They only work after the development seed has run. Change the super-admin password before any public deployment.
