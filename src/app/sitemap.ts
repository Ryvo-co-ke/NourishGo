import type { MetadataRoute } from "next";
import { listingQueries } from "@/modules/listing";
import { FOUNDER_LIST } from "@/shared/constants/founders";
import { LEGAL_NAV } from "@/shared/constants/legal";
import { ROUTES } from "@/shared/constants/endpoints";
import { env } from "@/shared/config/env";
import { logger } from "@/shared/logger";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env().APP_URL.replace(/\/$/, "");
  const url = (path: string) => `${base}${path}`;

  const staticPages: MetadataRoute.Sitemap = [
    { url: url(ROUTES.home), priority: 1 },
    { url: url(ROUTES.explore), priority: 0.9 },
    { url: url(ROUTES.becomeVendor), priority: 0.8 },
    { url: url(ROUTES.about), priority: 0.7 },
    { url: url(ROUTES.contact), priority: 0.5 },
    { url: url(ROUTES.impact), priority: 0.6 },
    { url: url(ROUTES.login), priority: 0.3 },
    { url: url(ROUTES.register), priority: 0.3 },
    ...FOUNDER_LIST.map((founder) => ({ url: url(ROUTES.founder(founder.slug)), priority: 0.4 })),
    ...LEGAL_NAV.map((item) => ({ url: url(ROUTES.legal(item.slug)), priority: 0.3 })),
  ];

  try {
    const listings = await listingQueries.search({ limit: 500 });
    return [
      ...staticPages,
      ...listings.map((listing) => ({ url: url(ROUTES.food(listing.slug)), lastModified: new Date(listing.pickupStart), priority: 0.8 })),
    ];
  } catch (error) {
    // A database hiccup must not break the sitemap.
    logger.warn("Sitemap listing lookup failed", error);
    return staticPages;
  }
}
