import { assertRule } from "../shared/domain-error";

export const RESERVATION_STATUSES = [
  "pending_payment",
  "confirmed",
  "collected",
  "cancelled",
  "expired",
] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export const RESERVATION_TRANSITIONS: Record<ReservationStatus, readonly ReservationStatus[]> = {
  pending_payment: ["confirmed", "cancelled", "expired"],
  confirmed: ["collected", "cancelled", "expired"],
  collected: [],
  cancelled: [],
  expired: [],
};

/** Statuses that still hold stock and therefore return it when they end. */
export const STOCK_HOLDING_STATUSES: readonly ReservationStatus[] = ["pending_payment", "confirmed"];

export const MAX_ITEMS_PER_RESERVATION = 5;

export function calculateTotal(unitPriceCents: number, quantity: number) {
  assertRule(quantity >= 1 && quantity <= MAX_ITEMS_PER_RESERVATION, `You can reserve 1–${MAX_ITEMS_PER_RESERVATION} items at a time.`);
  return unitPriceCents * quantity;
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Human-friendly pickup code shown to the consumer and typed/scanned by the vendor. */
export function generatePickupCode(length = 6) {
  let code = "";
  for (let i = 0; i < length; i++) code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  return code;
}

export function generateReference(prefix = "NG") {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${generatePickupCode(4)}`;
}
