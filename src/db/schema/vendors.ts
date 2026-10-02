import { sql } from "drizzle-orm";
import { boolean, check, doublePrecision, index, integer, pgEnum, pgTable, real, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { BUSINESS_TYPES } from "../../shared/constants/food";
import { VENDOR_STATUSES } from "../../domain/vendor/vendor-status";
import { users } from "./users";

export const businessTypeEnum = pgEnum("business_type", BUSINESS_TYPES);
export const vendorStatusEnum = pgEnum("vendor_status", VENDOR_STATUSES);

export const vendors = pgTable("vendors", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  businessName: varchar("business_name", { length: 140 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  businessType: businessTypeEnum("business_type").notNull(),
  description: text("description").notNull().default(""),
  logoUrl: text("logo_url"),
  coverUrl: text("cover_url"),
  coverPublicId: text("cover_public_id"),
  address: varchar("address", { length: 200 }).notNull(),
  neighborhood: varchar("neighborhood", { length: 80 }).notNull(),
  city: varchar("city", { length: 80 }).notNull().default("Nairobi"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  phone: varchar("phone", { length: 32 }),
  licenseNumber: varchar("license_number", { length: 80 }),
  status: vendorStatusEnum("status").notNull().default("pending"),
  statusReason: text("status_reason"),
  isVerified: boolean("is_verified").notNull().default(false),
  rating: real("rating").notNull().default(0),
  ratingCount: integer("rating_count").notNull().default(0),
  strikes: integer("strikes").notNull().default(0),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("vendors_status_idx").on(t.status),
  index("vendors_location_idx").on(t.city, t.neighborhood),
  check("vendors_strikes_nonnegative", sql`${t.strikes} >= 0`),
  check("vendors_rating_range", sql`${t.rating} >= 0 and ${t.rating} <= 5`),
]);

export type VendorRow = typeof vendors.$inferSelect;
