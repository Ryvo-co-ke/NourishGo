import { index, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const donorApplications = pgTable("donor_applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 120 }).notNull(),
  organization: varchar("organization", { length: 160 }),
  email: varchar("email", { length: 254 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  donationType: varchar("donation_type", { length: 32 }).notNull(),
  city: varchar("city", { length: 80 }).notNull(),
  details: text("details").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("donor_applications_created_at_idx").on(table.createdAt),
]);

export type DonorApplicationRow = typeof donorApplications.$inferSelect;
