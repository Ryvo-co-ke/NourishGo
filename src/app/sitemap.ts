import type { MetadataRoute } from "next";
import { listingQueries } from "@/modules/listing";
import { FOUNDER_LIST } from "@/shared/constants/founders";
import { ROUTES } from "@/shared/constants/endpoints";
import { logger } from "@/shared/logger";
import { SITE_URL } from "@/shared/seo/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => path === ROUTES.home ? SITE_URL : `${SITE_URL}${path}`;

  const publicPages: MetadataRoute.Sitemap = [
    { url: url(ROUTES.home), priority: 1 },
    { url: url(ROUTES.becomeVendor), priority: 0.8 },
    { url: url(ROUTES.becomeDonor), priority: 0.7 },
    { url: url(ROUTES.about), priority: 0.7 },
    { url: url(ROUTES.contact), priority: 0.5 },
    { url: url(ROUTES.impact), priority: 0.6 },
    { url: url(ROUTES.foodSafety), priority: 0.6 },
    ...FOUNDER_LIST.map((founder) => ({ url: url(ROUTES.founder(founder.slug)), priority: 0.4 })),
  ];

  try {
    const listings = await listingQueries.search({ limit: 50_000 - publicPages.length });
    const indexablePages: MetadataRoute.Sitemap = listings.map((listing) => ({
      url: url(ROUTES.food(listing.slug)),
      priority: 0.8,
    }));
    if (listings.length > 0) indexablePages.unshift({ url: url(ROUTES.explore), priority: 0.9 });
    return [
      ...publicPages,
      ...indexablePages,
    ];
  } catch (error) {
    logger.warn("Sitemap listing lookup failed", error);
    return publicPages;
  }
}
