import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { RESERVATION_STATUSES } from "../../domain/reservation/reservation-policy";
import { PAYMENT_STATUSES } from "../../domain/payment/payment-gateway";
import { users } from "./users";
import { vendors } from "./vendors";
import { listings } from "./listings";

export const reservationStatusEnum = pgEnum("reservation_status", RESERVATION_STATUSES);
export const paymentStatusEnum = pgEnum("payment_status", PAYMENT_STATUSES);

export const reservations = pgTable(
  "reservations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    consumerId: uuid("consumer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    vendorId: uuid("vendor_id")
      .notNull()
      .references(() => vendors.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
    originalUnitPriceCents: integer("original_unit_price_cents").notNull(),
    totalCents: integer("total_cents").notNull(),
    status: reservationStatusEnum("status").notNull().default("pending_payment"),
    pickupCode: varchar("pickup_code", { length: 12 }).notNull().unique(),
    holdExpiresAt: timestamp("hold_expires_at", { withTimezone: true }).notNull(),
    collectedAt: timestamp("collected_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("reservations_consumer_idx").on(t.consumerId),
    index("reservations_vendor_idx").on(t.vendorId, t.status),
    index("reservations_expiry_idx").on(t.status, t.holdExpiresAt),
    index("reservations_listing_idx").on(t.listingId),
    check("reservations_quantity_positive", sql`${t.quantity} > 0`),
    check("reservations_amounts_valid", sql`${t.unitPriceCents} > 0 and ${t.originalUnitPriceCents} > 0 and ${t.totalCents} > 0`),
  ],
);

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  reservationId: uuid("reservation_id")
    .notNull()
    .references(() => reservations.id, { onDelete: "cascade" }),
  provider: varchar("provider", { length: 24 }).notNull(),
  reference: varchar("reference", { length: 64 }).notNull().unique(),
  amountCents: integer("amount_cents").notNull(),
  currency: varchar("currency", { length: 8 }).notNull().default("KES"),
  status: paymentStatusEnum("status").notNull().default("initialized"),
  authorizationUrl: text("authorization_url"),
  rawPayload: jsonb("raw_payload"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("payments_status_idx").on(t.status, t.createdAt),
  index("payments_reservation_idx").on(t.reservationId),
  check("payments_amount_positive", sql`${t.amountCents} > 0`),
]);

export type ReservationRow = typeof reservations.$inferSelect;
export type PaymentRow = typeof payments.$inferSelect;
