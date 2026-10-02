import { z } from "zod";
import { DIETARY_TAGS, FOOD_CATEGORIES, type FoodCategory } from "@/shared/constants/food";
import { LISTING_STATUSES, type ListingStatus } from "@/domain/listing/listing-policy";
import { imageRefSchema } from "@/modules/media";

const shillings = z.coerce.number().positive().max(1_000_000);

export const listingInputSchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().max(2000).default(""),
  category: z.enum(FOOD_CATEGORIES),
  originalPrice: shillings,
  rescuePrice: shillings,
  quantity: z.coerce.number().int().min(0).max(500),
  pickupStart: z.coerce.date(),
  pickupEnd: z.coerce.date(),
  dietaryTags: z.array(z.enum(DIETARY_TAGS)).default([]),
  allergens: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  images: z.array(imageRefSchema).max(6).default([]),
});
export type ListingInput = z.infer<typeof listingInputSchema>;

export const listingStatusSchema = z.object({ status: z.enum(["active", "paused"]) });
export const moderationSchema = z.object({
  action: z.enum(["remove", "restore"]),
  reason: z.string().trim().max(500).optional(),
});
export const flagSchema = z.object({ reason: z.string().trim().min(5).max(500) });
export const flagResolutionSchema = z.object({ action: z.enum(["dismiss", "uphold"]) });
export const imagePatchSchema = z.object({
  altText: z.string().max(160).optional(),
  position: z.coerce.number().int().min(0).max(20).optional(),
});

export const searchParamsSchema = z.object({
  q: z.string().trim().max(80).optional(),
  category: z.enum(FOOD_CATEGORIES).optional().catch(undefined),
  maxPrice: z.coerce.number().positive().optional().catch(undefined),
  dietary: z.enum(DIETARY_TAGS).optional().catch(undefined),
  sort: z.enum(["ending-soon", "price-asc", "discount", "newest"]).optional().catch(undefined),
});
export type SearchParams = z.infer<typeof searchParamsSchema>;

export interface FoodCardDTO {
  id: string;
  slug: string;
  title: string;
  category: FoodCategory;
  image: string;
  originalPriceCents: number;
  rescuePriceCents: number;
  discountPct: number;
  quantityAvailable: number;
  quantityTotal: number;
  pickupStart: string;
  pickupEnd: string;
  status: ListingStatus;
  vendorName: string;
  vendorSlug: string;
  vendorRating: number;
  vendorVerified: boolean;
  locationLabel: string;
  dietaryTags: string[];
  isNew: boolean;
  isLastFew: boolean;
  isClosingSoon: boolean;
  isAvailableNow: boolean;
}

export { LISTING_STATUSES };
