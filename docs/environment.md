# Environment files and credentials

Files beginning with `.` are hidden by default on Linux/macOS and by many project explorers. Enable **Show hidden files** to see `.env`.

In the hosted preview, the platform owns `.env` and may replace it with only `DATABASE_URL` each time the runtime boots. That is expected. Put real secrets in the platform's **Secrets / Environment variables** panel, not in source control.

For local development:

```bash
./scripts/setup-env.sh
```

That copies the visible `config/nourishgo.env.example` to `.env.local`, generates a random 48-byte `AUTH_SECRET`, and locks the file permissions. Next.js loads `.env.local` automatically. The file is ignored by Git.

For production, set `APP_URL` and `NEXT_PUBLIC_APP_URL` to the canonical public origin (currently `https://nourishgo.ryvo.co.ke`). Set `GOOGLE_SITE_VERIFICATION` only to the verification token issued for this site; leave it empty until one is available. These values do not contain secrets other than the optional verification token.

Run `npm run audit:seo` against a running app to check rendered public-page metadata, private-route handling, filtered Explore canonicalization, social image availability, robots, sitemap, JSON-LD, and 404 behavior. Set `SEO_AUDIT_BASE_URL` when the app is listening on a non-default origin.

Cloudinary can be configured with a single `CLOUDINARY_URL` from the Cloudinary dashboard and an optional `CLOUDINARY_FOLDER` (defaults to `nourishgo`). Keep the URL private: it contains the API key and secret. Rotating the Cloudinary API secret invalidates credentials previously shared or exposed.

Demo credentials are documented at the bottom of `config/nourishgo.env.example`. They only work after the development seed has run. Change the super-admin password before any public deployment.
