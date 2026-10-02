import { sql } from "drizzle-orm";
import { check, index, integer, pgEnum, pgTable, primaryKey, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { FOOD_CATEGORIES } from "../../shared/constants/food";
import { LISTING_STATUSES } from "../../domain/listing/listing-policy";
import { vendors } from "./vendors";
import { users } from "./users";

export const foodCategoryEnum = pgEnum("food_category", FOOD_CATEGORIES);
export const listingStatusEnum = pgEnum("listing_status", LISTING_STATUSES);
export const flagStatusEnum = pgEnum("flag_status", ["open", "resolved", "dismissed"]);

export const listings = pgTable(
  "food_listings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    vendorId: uuid("vendor_id")
      .notNull()
      .references(() => vendors.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 140 }).notNull(),
    slug: varchar("slug", { length: 180 }).notNull().unique(),
    description: text("description").notNull().default(""),
    category: foodCategoryEnum("category").notNull(),
    originalPriceCents: integer("original_price_cents").notNull(),
    rescuePriceCents: integer("rescue_price_cents").notNull(),
    quantityTotal: integer("quantity_total").notNull(),
    quantityAvailable: integer("quantity_available").notNull(),
    pickupStart: timestamp("pickup_start", { withTimezone: true }).notNull(),
    pickupEnd: timestamp("pickup_end", { withTimezone: true }).notNull(),
    dietaryTags: text("dietary_tags").array().notNull().default([]),
    allergens: text("allergens").array().notNull().default([]),
    status: listingStatusEnum("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("food_listings_vendor_idx").on(t.vendorId),
    index("food_listings_status_idx").on(t.status, t.pickupEnd),
    index("food_listings_category_idx").on(t.category, t.status, t.pickupEnd),
    index("food_listings_price_idx").on(t.rescuePriceCents),
    check("food_listings_prices_positive", sql`${t.originalPriceCents} > 0 and ${t.rescuePriceCents} > 0`),
    check("food_listings_rescue_below_original", sql`${t.rescuePriceCents} < ${t.originalPriceCents}`),
    check("food_listings_quantities_valid", sql`${t.quantityTotal} >= 0 and ${t.quantityAvailable} >= 0 and ${t.quantityAvailable} <= ${t.quantityTotal}`),
    check("food_listings_pickup_window_valid", sql`${t.pickupEnd} > ${t.pickupStart}`),
  ],
);

export const listingImages = pgTable(
  "listing_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    publicId: text("public_id"),
    altText: varchar("alt_text", { length: 160 }).notNull().default(""),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("listing_images_listing_idx").on(t.listingId)],
);

export const favorites = pgTable(
  "favorites",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.listingId] })],
);

export const listingFlags = pgTable("listing_flags", {
  id: uuid("id").primaryKey().defaultRandom(),
  listingId: uuid("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  reporterId: uuid("reporter_id").references(() => users.id, { onDelete: "set null" }),
  reason: text("reason").notNull(),
  status: flagStatusEnum("status").notNull().default("open"),
  resolvedById: uuid("resolved_by_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
}, (t) => [
  index("listing_flags_status_idx").on(t.status, t.createdAt),
  index("listing_flags_listing_idx").on(t.listingId),
]);

export type ListingRow = typeof listings.$inferSelect;
export type ListingImageRow = typeof listingImages.$inferSelect;
