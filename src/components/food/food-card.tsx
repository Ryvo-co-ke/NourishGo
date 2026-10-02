import Link from "next/link";
import { BadgeCheck, Clock } from "lucide-react";
import type { FoodCardDTO } from "@/modules/listing/contracts";
import { Badge, RatingPill } from "@/components/ui/primitives";
import { FOOD_CATEGORY_META } from "@/shared/constants/food";
import { ROUTES } from "@/shared/constants/endpoints";
import { cn, formatMoney, formatTime, timeLeftLabel } from "@/shared/utils";
import { CardCarousel } from "./card-carousel";
import { FavoriteButton } from "./favorite-button";

export function FoodCard({ listing, isFavorite, className }: { listing: FoodCardDTO; isFavorite: boolean; className?: string }) {
  return (
    <Link href={ROUTES.food(listing.slug)} className={cn("group block w-[78vw] max-w-[340px] flex-none snap-start sm:w-[300px]", className)}>
      <div className="relative aspect-[1.15] overflow-hidden rounded-2xl bg-sand shadow-sm ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-card">
        <CardCarousel images={[listing.image]} title={listing.title} />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          <Badge tone="brand">Save {listing.discountPct}%</Badge>
          {listing.isLastFew && <Badge tone="accent">Only {listing.quantityAvailable} left</Badge>}
          {listing.isNew && !listing.isLastFew && <Badge>Just listed</Badge>}
        </div>
        <div className="absolute right-3 top-3">
          <FavoriteButton listingId={listing.id} initialActive={isFavorite} />
        </div>
        <div className="absolute bottom-3 left-3">
          <Badge tone={listing.isClosingSoon ? "accent" : "white"}>
            <Clock className="h-3 w-3" /> {timeLeftLabel(listing.pickupEnd)}
          </Badge>
        </div>
      </div>

      <div className="mt-3 space-y-0.5 px-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <h3 className="truncate text-[15px] font-bold text-ink">{listing.vendorName}</h3>
            {listing.vendorVerified && <span role="img" aria-label="Verified vendor" title="Verified vendor"><BadgeCheck aria-hidden className="h-4 w-4 shrink-0 fill-brand-50 text-brand-700" /></span>}
          </div>
          <RatingPill rating={listing.vendorRating} />
        </div>
        <p className="truncate text-[13.5px] text-stone-500">{listing.title}</p>
        <p className="truncate text-[13px] text-stone-500">
          {FOOD_CATEGORY_META[listing.category].emoji} {listing.locationLabel} · Pickup {formatTime(listing.pickupStart)}–{formatTime(listing.pickupEnd)}
        </p>
        <p className="flex items-baseline gap-2 pt-0.5">
          <span className="text-[15px] font-extrabold text-brand-700">{formatMoney(listing.rescuePriceCents)}</span>
          <span className="text-[13px] font-medium text-stone-400 line-through">{formatMoney(listing.originalPriceCents)}</span>
        </p>
      </div>
    </Link>
  );
}
