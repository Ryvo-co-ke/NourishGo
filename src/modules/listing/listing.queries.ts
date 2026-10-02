import "server-only";
import { listingRepository, type ListingSearchFilter } from "@/infrastructure/persistence/drizzle/repositories";
import { discountPercent } from "@/domain/listing/listing-policy";
import { ASSETS } from "@/shared/constants/assets";
import { ROUTES } from "@/shared/constants/endpoints";
import type { SearchParams } from "./contracts";
import { toFoodCard } from "./listing.mapper";

async function search(filter: ListingSearchFilter) {
  const rows = await listingRepository.search(filter);
  const now = Date.now();
  return rows.map((row) => toFoodCard(row, now));
}

export const listingQueries = {
  search,

  explore: (params: SearchParams) =>
    search({
      q: params.q,
      category: params.category,
      maxPriceCents: params.maxPrice ? params.maxPrice * 100 : undefined,
      dietary: params.dietary,
      sort: params.sort,
      limit: 48,
    }),

  async homepageSections() {
    const [endingSoon, bestDeals, meals, bakery, budget] = await Promise.all([
      search({ sort: "ending-soon", limit: 5 }),
      search({ sort: "discount", limit: 5 }),
      search({ category: "prepared_meal", limit: 5 }),
      search({ category: "baked_good", limit: 5 }),
      search({ maxPriceCents: 30_000, sort: "price-asc", limit: 5 }),
    ]);
    return [
      { title: "Ending soon — grab it before it's gone", href: `${ROUTES.explore}?sort=ending-soon`, data: endingSoon },
      { title: "Biggest savings today", href: `${ROUTES.explore}?sort=discount`, data: bestDeals },
      { title: "Hot meals from local kitchens", href: `${ROUTES.explore}?category=prepared_meal`, data: meals },
      { title: "Fresh from the oven", href: `${ROUTES.explore}?category=baked_good`, data: bakery },
      { title: "Under KSh 300", href: `${ROUTES.explore}?maxPrice=300&sort=price-asc`, data: budget },
    ];
  },

  async detail(slug: string) {
    const found = await listingRepository.findBySlug(slug);
    if (!found) return null;
    const { listing, vendor, images } = found;
    return {
      ...listing,
      pickupStart: listing.pickupStart.toISOString(),
      pickupEnd: listing.pickupEnd.toISOString(),
      discountPct: discountPercent(listing.originalPriceCents, listing.rescuePriceCents),
      images: images.length ? images.map((i) => ({ url: i.url, altText: i.altText })) : [{ url: ASSETS.listingFallback, altText: listing.title }],
      vendor,
      isReservable:
        listing.status === "active" &&
        vendor.status === "approved" &&
        listing.quantityAvailable > 0 &&
        listing.pickupEnd.getTime() > Date.now(),
    };
  },

  async similar(listingId: string, category: ListingSearchFilter["category"], vendorId: string) {
    const [sameCategory, fromVendor] = await Promise.all([
      search({ category, limit: 8 }),
      search({ vendorId, limit: 8 }),
    ]);
    const seen = new Set([listingId]);
    return [...fromVendor, ...sameCategory].filter((card) => !seen.has(card.id) && seen.add(card.id)).slice(0, 6);
  },

  forVendor: (vendorId: string, q?: string) => search({ vendorId, q, includeUnavailable: true, sort: "newest", limit: 200 }),
  forAdmin: (q?: string) => search({ q, includeUnavailable: true, sort: "newest", limit: 200 }),
  favoriteIds: (userId: string) => listingRepository.favoriteIds(userId),
  favoriteSet: async (userId?: string | null) => new Set(userId ? await listingRepository.favoriteIds(userId) : []),
  findById: (id: string) => listingRepository.findById(id),
  images: (id: string) => listingRepository.images(id),
  openFlags: () => listingRepository.openFlags(),
};
