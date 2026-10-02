import type { MetadataRoute } from "next";
import { env } from "@/shared/config/env";

export default function robots(): MetadataRoute.Robots {
  const base = env().APP_URL.replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/vendor", "/account", "/api/", "/payment/", "/reset-password"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
