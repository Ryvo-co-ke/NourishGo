import { BRAND } from "@/shared/constants/branding";
import { SITE_URL } from "@/shared/seo/site";

export const dynamic = "force-static";

export function GET() {
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
  const body = [
    `Contact: mailto:${BRAND.supportEmail}`,
    `Expires: ${expires}`,
    `Preferred-Languages: en, sw`,
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    "Policy: Please report vulnerabilities privately and allow us reasonable time to fix them before disclosure.",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" },
  });
}
