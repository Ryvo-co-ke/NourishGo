import { assertRule } from "../shared/domain-error";

export const LISTING_STATUSES = ["active", "paused", "sold_out", "expired", "removed"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

/** Rescue food must be meaningfully cheaper than the shelf price. */
export const MIN_DISCOUNT_PERCENT = 30;
export const MAX_PICKUP_WINDOW_HOURS = 48;

export function discountPercent(originalCents: number, rescueCents: number) {
  if (originalCents <= 0) return 0;
  return Math.round(((originalCents - rescueCents) / originalCents) * 100);
}

export function assertValidPricing(originalCents: number, rescueCents: number) {
  assertRule(rescueCents > 0, "Rescue price must be greater than zero.");
  assertRule(rescueCents < originalCents, "Rescue price must be lower than the original price.");
  assertRule(
    discountPercent(originalCents, rescueCents) >= MIN_DISCOUNT_PERCENT,
    `Rescue price must be at least ${MIN_DISCOUNT_PERCENT}% below the original price.`,
  );
}

export function assertValidPickupWindow(start: Date, end: Date) {
  assertRule(end.getTime() > start.getTime(), "Pickup window must end after it starts.");
  const hours = (end.getTime() - start.getTime()) / 3_600_000;
  assertRule(hours <= MAX_PICKUP_WINDOW_HOURS, `Pickup window cannot exceed ${MAX_PICKUP_WINDOW_HOURS} hours.`);
}

export interface ReservableListing {
  status: ListingStatus;
  quantityAvailable: number;
  pickupEnd: Date;
}

export function assertReservable(listing: ReservableListing, quantity: number, now = new Date()) {
  assertRule(listing.status === "active", "This listing is not available right now.");
  assertRule(listing.pickupEnd.getTime() > now.getTime(), "The pickup window for this listing has closed.");
  assertRule(quantity >= 1, "Reserve at least one item.");
  assertRule(quantity <= listing.quantityAvailable, `Only ${listing.quantityAvailable} left.`);
}

/** Status to apply after stock changes. Removed/paused listings keep their status. */
export function statusAfterStockChange(current: ListingStatus, remaining: number): ListingStatus {
  if (current === "active" && remaining <= 0) return "sold_out";
  if (current === "sold_out" && remaining > 0) return "active";
  return current;
}
