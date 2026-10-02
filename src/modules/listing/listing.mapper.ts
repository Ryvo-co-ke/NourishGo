import type { ListingCardRow } from "@/infrastructure/persistence/drizzle/repositories";
import { discountPercent } from "@/domain/listing/listing-policy";
import { ASSETS } from "@/shared/constants/assets";
import type { FoodCardDTO } from "./contracts";

const NEW_WINDOW_MS = 6 * 3_600_000;

export function toFoodCard(row: ListingCardRow, now = Date.now()): FoodCardDTO {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    image: row.image ?? ASSETS.listingFallback,
    originalPriceCents: row.originalPriceCents,
    rescuePriceCents: row.rescuePriceCents,
    discountPct: discountPercent(row.originalPriceCents, row.rescuePriceCents),
    quantityAvailable: row.quantityAvailable,
    quantityTotal: row.quantityTotal,
    pickupStart: row.pickupStart.toISOString(),
    pickupEnd: row.pickupEnd.toISOString(),
    status: row.status,
    vendorName: row.vendorName,
    vendorSlug: row.vendorSlug,
    vendorRating: row.vendorRating,
    vendorVerified: row.vendorVerified,
    locationLabel: `${row.neighborhood}, ${row.city}`,
    dietaryTags: row.dietaryTags,
    isNew: now - row.createdAt.getTime() < NEW_WINDOW_MS,
    isLastFew: row.quantityAvailable > 0 && row.quantityAvailable <= 3,
    isClosingSoon: row.pickupEnd.getTime() - now < 2 * 3_600_000,
    isAvailableNow: row.status === "active" && row.quantityAvailable > 0 && row.pickupEnd.getTime() > now,
  };
}
