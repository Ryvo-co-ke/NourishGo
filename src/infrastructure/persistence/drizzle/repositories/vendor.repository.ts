import { and, count, desc, eq, sql } from "drizzle-orm";
import { db, type DbExecutor } from "@/db";
import { users, vendors } from "@/db/schema";
import type { VendorStatus } from "@/domain/vendor/vendor-status";
import { matchAnyText, searchRankOrder } from "./search-utils";

type NewVendor = typeof vendors.$inferInsert;

export const vendorRepository = {
  findById: async (id: string) => (await db.select().from(vendors).where(eq(vendors.id, id)).limit(1))[0] ?? null,

  findByUserId: async (userId: string) =>
    (await db.select().from(vendors).where(eq(vendors.userId, userId)).limit(1))[0] ?? null,

  findBySlug: async (slug: string) => (await db.select().from(vendors).where(eq(vendors.slug, slug)).limit(1))[0] ?? null,

  create: async (input: NewVendor, executor: DbExecutor = db) => (await executor.insert(vendors).values(input).returning())[0],

  update: async (id: string, patch: Partial<NewVendor>, executor: DbExecutor = db) =>
    (await executor.update(vendors).set({ ...patch, updatedAt: new Date() }).where(eq(vendors.id, id)).returning())[0],

  list: (status?: VendorStatus, q?: string) =>
    db
      .select({
        id: vendors.id,
        businessName: vendors.businessName,
        slug: vendors.slug,
        businessType: vendors.businessType,
        neighborhood: vendors.neighborhood,
        city: vendors.city,
        status: vendors.status,
        isVerified: vendors.isVerified,
        statusReason: vendors.statusReason,
        strikes: vendors.strikes,
        rating: vendors.rating,
        licenseNumber: vendors.licenseNumber,
        createdAt: vendors.createdAt,
        ownerName: users.name,
        ownerEmail: users.email,
        phone: vendors.phone,
      })
      .from(vendors)
      .innerJoin(users, eq(users.id, vendors.userId))
      .where(and(
        status ? eq(vendors.status, status) : undefined,
        q ? matchAnyText(
          [vendors.businessName, sql`${vendors.businessType}::text`, vendors.address, vendors.neighborhood, vendors.city, vendors.licenseNumber, sql`${vendors.status}::text`, users.name, users.email],
          q,
        ) : undefined,
      ))
      .orderBy(
        ...(q
          ? [
              searchRankOrder(
                [vendors.businessName, sql`${vendors.businessType}::text`, vendors.address, vendors.neighborhood, vendors.city, vendors.licenseNumber, sql`${vendors.status}::text`, users.name, users.email],
                q,
              ),
              desc(vendors.createdAt),
            ]
          : [desc(vendors.createdAt)]),
      ),

  countByStatus: () => db.select({ status: vendors.status, total: count() }).from(vendors).groupBy(vendors.status),
};
