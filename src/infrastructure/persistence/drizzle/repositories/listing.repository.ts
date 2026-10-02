import { and, asc, count, desc, eq, gt, lte, or, sql, type SQL } from "drizzle-orm";
import { db, type DbExecutor } from "@/db";
import { favorites, listingFlags, listingImages, listings, users, vendors } from "@/db/schema";
import type { ListingStatus } from "@/domain/listing/listing-policy";
import type { FoodCategory } from "@/shared/constants/food";
import { matchAnyText, searchRankOrder } from "./search-utils";

type NewListing = typeof listings.$inferInsert;

export type ListingSort = "ending-soon" | "price-asc" | "discount" | "newest";

export interface ListingSearchFilter {
  q?: string;
  category?: FoodCategory;
  maxPriceCents?: number;
  dietary?: string;
  vendorId?: string;
  sort?: ListingSort;
  limit?: number;
  /** Admin & vendor views include listings that are closed, paused or removed. */
  includeUnavailable?: boolean;
  status?: ListingStatus;
}

const firstImage = sql<string | null>`(select ${listingImages.url} from ${listingImages} where ${listingImages.listingId} = ${listings.id} order by ${listingImages.position} asc limit 1)`;

const cardColumns = {
  id: listings.id,
  slug: listings.slug,
  title: listings.title,
  category: listings.category,
  originalPriceCents: listings.originalPriceCents,
  rescuePriceCents: listings.rescuePriceCents,
  quantityAvailable: listings.quantityAvailable,
  quantityTotal: listings.quantityTotal,
  pickupStart: listings.pickupStart,
  pickupEnd: listings.pickupEnd,
  status: listings.status,
  dietaryTags: listings.dietaryTags,
  createdAt: listings.createdAt,
  image: firstImage,
  vendorId: vendors.id,
  vendorName: vendors.businessName,
  vendorSlug: vendors.slug,
  vendorRating: vendors.rating,
  vendorVerified: vendors.isVerified,
  neighborhood: vendors.neighborhood,
  city: vendors.city,
};

const SORTS: Record<ListingSort, SQL[]> = {
  "ending-soon": [asc(listings.pickupEnd)],
  "price-asc": [asc(listings.rescuePriceCents)],
  discount: [desc(sql`(${listings.originalPriceCents} - ${listings.rescuePriceCents})::float / ${listings.originalPriceCents}`)],
  newest: [desc(listings.createdAt)],
};

export type ListingCardRow = Awaited<ReturnType<typeof listingRepository.search>>[number];

export const listingRepository = {
  search: (filter: ListingSearchFilter & { vendorId?: string }) => {
    const conditions: SQL[] = [];
    if (!filter.includeUnavailable) {
      conditions.push(
        eq(listings.status, "active"),
        gt(listings.pickupEnd, new Date()),
        gt(listings.quantityAvailable, 0),
        eq(vendors.status, "approved"),
      );
    }
    if (filter.status) conditions.push(eq(listings.status, filter.status));
    if (filter.vendorId) conditions.push(eq(listings.vendorId, filter.vendorId));
    if (filter.q) {
      conditions.push(matchAnyText([listings.title, sql`${listings.category}::text`, vendors.businessName, vendors.neighborhood, vendors.city], filter.q)!);
    }
    if (filter.category) conditions.push(eq(listings.category, filter.category));
    if (filter.maxPriceCents) conditions.push(lte(listings.rescuePriceCents, filter.maxPriceCents));
    if (filter.dietary) conditions.push(sql`${filter.dietary} = any(${listings.dietaryTags})`);

    const order = filter.q
      ? [searchRankOrder([listings.title, sql`${listings.category}::text`, vendors.businessName, vendors.neighborhood, vendors.city], filter.q), desc(listings.createdAt)]
      : SORTS[filter.sort ?? "ending-soon"];

    return db
      .select(cardColumns)
      .from(listings)
      .innerJoin(vendors, eq(vendors.id, listings.vendorId))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(...order)
      .limit(filter.limit ?? 24);
  },

  findBySlug: async (slug: string) => {
    const [row] = await db
      .select({
        listing: listings,
        vendor: {
          id: vendors.id,
          businessName: vendors.businessName,
          slug: vendors.slug,
          businessType: vendors.businessType,
          description: vendors.description,
          address: vendors.address,
          neighborhood: vendors.neighborhood,
          city: vendors.city,
          rating: vendors.rating,
          ratingCount: vendors.ratingCount,
          isVerified: vendors.isVerified,
          status: vendors.status,
          phone: vendors.phone,
        },
      })
      .from(listings)
      .innerJoin(vendors, eq(vendors.id, listings.vendorId))
      .where(eq(listings.slug, slug))
      .limit(1);
    if (!row) return null;
    const images = await listingRepository.images(row.listing.id);
    return { ...row, images };
  },

  findById: async (id: string, executor: DbExecutor = db) =>
    (await executor.select().from(listings).where(eq(listings.id, id)).limit(1))[0] ?? null,

  /** Row-level lock so concurrent reservations cannot oversell stock. */
  findByIdForUpdate: async (id: string, executor: DbExecutor) => {
    const rows = await executor.select().from(listings).where(eq(listings.id, id)).for("update").limit(1);
    return rows[0] ?? null;
  },

  create: async (input: NewListing, executor: DbExecutor = db) => (await executor.insert(listings).values(input).returning())[0],

  update: async (id: string, patch: Partial<NewListing>, executor: DbExecutor = db) =>
    (await executor.update(listings).set({ ...patch, updatedAt: new Date() }).where(eq(listings.id, id)).returning())[0],

  remove: (id: string) => db.delete(listings).where(eq(listings.id, id)),

  countByStatus: () => db.select({ status: listings.status, total: count() }).from(listings).groupBy(listings.status),

  images: (listingId: string) =>
    db.select().from(listingImages).where(eq(listingImages.listingId, listingId)).orderBy(asc(listingImages.position)),

  addImage: async (input: typeof listingImages.$inferInsert) => (await db.insert(listingImages).values(input).returning())[0],

  findImage: async (imageId: string) =>
    (await db.select().from(listingImages).where(eq(listingImages.id, imageId)).limit(1))[0] ?? null,

  updateImage: async (imageId: string, patch: { altText?: string; position?: number }) =>
    (await db.update(listingImages).set(patch).where(eq(listingImages.id, imageId)).returning())[0],

  removeImage: (imageId: string) => db.delete(listingImages).where(eq(listingImages.id, imageId)),

  favoriteIds: async (userId: string) =>
    (await db.select({ listingId: favorites.listingId }).from(favorites).where(eq(favorites.userId, userId))).map((r) => r.listingId),

  toggleFavorite: async (userId: string, listingId: string) => {
    const deleted = await db
      .delete(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.listingId, listingId)))
      .returning();
    if (deleted.length) return false;
    await db.insert(favorites).values({ userId, listingId }).onConflictDoNothing();
    return true;
  },

  createFlag: async (input: typeof listingFlags.$inferInsert) => (await db.insert(listingFlags).values(input).returning())[0],

  hasOpenFlagFrom: async (listingId: string, reporterId: string) => {
    const rows = await db
      .select({ id: listingFlags.id })
      .from(listingFlags)
      .where(and(eq(listingFlags.listingId, listingId), eq(listingFlags.reporterId, reporterId), eq(listingFlags.status, "open")))
      .limit(1);
    return rows.length > 0;
  },

  findFlag: async (id: string) => (await db.select().from(listingFlags).where(eq(listingFlags.id, id)).limit(1))[0] ?? null,

  updateFlag: (id: string, patch: Partial<typeof listingFlags.$inferInsert>) =>
    db.update(listingFlags).set(patch).where(eq(listingFlags.id, id)),

  openFlags: () =>
    db
      .select({
        id: listingFlags.id,
        reason: listingFlags.reason,
        createdAt: listingFlags.createdAt,
        listingId: listings.id,
        listingTitle: listings.title,
        listingSlug: listings.slug,
        listingStatus: listings.status,
        vendorName: vendors.businessName,
        vendorStrikes: vendors.strikes,
        reporterName: users.name,
      })
      .from(listingFlags)
      .innerJoin(listings, eq(listings.id, listingFlags.listingId))
      .innerJoin(vendors, eq(vendors.id, listings.vendorId))
      .leftJoin(users, eq(users.id, listingFlags.reporterId))
      .where(eq(listingFlags.status, "open"))
      .orderBy(desc(listingFlags.createdAt)),
};
