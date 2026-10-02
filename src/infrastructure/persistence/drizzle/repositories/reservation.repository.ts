import { and, desc, eq, inArray, lt, or, sql, type SQL } from "drizzle-orm";
import { db, type DbExecutor } from "@/db";
import { alias } from "drizzle-orm/pg-core";
import { listingImages, listings, payments, reservations, users, vendors } from "@/db/schema";
import type { ReservationStatus } from "@/domain/reservation/reservation-policy";
import { matchAnyText, searchRankOrder } from "./search-utils";

type NewReservation = typeof reservations.$inferInsert;
type NewPayment = typeof payments.$inferInsert;

const listingImage = sql<string | null>`(select ${listingImages.url} from ${listingImages} where ${listingImages.listingId} = ${listings.id} order by ${listingImages.position} asc limit 1)`;

const viewColumns = {
  id: reservations.id,
  status: reservations.status,
  quantity: reservations.quantity,
  totalCents: reservations.totalCents,
  unitPriceCents: reservations.unitPriceCents,
  originalUnitPriceCents: reservations.originalUnitPriceCents,
  pickupCode: reservations.pickupCode,
  holdExpiresAt: reservations.holdExpiresAt,
  collectedAt: reservations.collectedAt,
  createdAt: reservations.createdAt,
  listingId: listings.id,
  listingTitle: listings.title,
  listingSlug: listings.slug,
  pickupStart: listings.pickupStart,
  pickupEnd: listings.pickupEnd,
  image: listingImage,
  vendorName: vendors.businessName,
  vendorAddress: vendors.address,
  vendorNeighborhood: vendors.neighborhood,
  consumerName: users.name,
  consumerEmail: users.email,
};

export type ReservationView = Awaited<ReturnType<typeof reservationRepository.list>>[number];

export const reservationRepository = {
  create: async (input: NewReservation, executor: DbExecutor = db) =>
    (await executor.insert(reservations).values(input).returning())[0],

  findById: async (id: string, executor: DbExecutor = db) =>
    (await executor.select().from(reservations).where(eq(reservations.id, id)).limit(1))[0] ?? null,

  findByIdForUpdate: async (id: string, executor: DbExecutor) =>
    (await executor.select().from(reservations).where(eq(reservations.id, id)).for("update").limit(1))[0] ?? null,

  findByPickupCode: async (code: string, executor: DbExecutor = db) =>
    (await executor.select().from(reservations).where(eq(reservations.pickupCode, code)).for("update").limit(1))[0] ?? null,

  update: async (id: string, patch: Partial<NewReservation>, executor: DbExecutor = db) =>
    (await executor.update(reservations).set(patch).where(eq(reservations.id, id)).returning())[0],

  list: (filter: { consumerId?: string; vendorId?: string; statuses?: ReservationStatus[]; q?: string; limit?: number }) => {
    const conditions: SQL[] = [];
    if (filter.consumerId) conditions.push(eq(reservations.consumerId, filter.consumerId));
    if (filter.vendorId) conditions.push(eq(reservations.vendorId, filter.vendorId));
    if (filter.statuses?.length) conditions.push(inArray(reservations.status, filter.statuses));
    if (filter.q) {
      conditions.push(matchAnyText(
        [reservations.pickupCode, sql`${reservations.status}::text`, listings.title, vendors.businessName, users.name, users.email],
        filter.q,
      )!);
    }
    const order = filter.q
      ? [
          searchRankOrder([reservations.pickupCode, sql`${reservations.status}::text`, listings.title, vendors.businessName, users.name, users.email], filter.q),
          desc(reservations.createdAt),
        ]
      : [desc(reservations.createdAt)];
    return db
      .select(viewColumns)
      .from(reservations)
      .innerJoin(listings, eq(listings.id, reservations.listingId))
      .innerJoin(vendors, eq(vendors.id, reservations.vendorId))
      .innerJoin(users, eq(users.id, reservations.consumerId))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(...order)
      .limit(filter.limit ?? 100);
  },

  /** Unpaid holds that ran out, or paid orders whose pickup window closed. */
  findExpirable: (now: Date) =>
    db
      .select({ id: reservations.id })
      .from(reservations)
      .innerJoin(listings, eq(listings.id, reservations.listingId))
      .where(
        sql`(${reservations.status} = 'pending_payment' and ${reservations.holdExpiresAt} < ${now})
          or (${reservations.status} = 'confirmed' and ${listings.pickupEnd} < ${now})`,
      ),

  /** Everything the notification templates need, in one round trip. */
  findNotificationView: async (id: string, executor: DbExecutor = db) => {
    const vendorOwner = alias(users, "vendor_owner");
    const rows = await executor
      .select({
        id: reservations.id,
        quantity: reservations.quantity,
        totalCents: reservations.totalCents,
        unitPriceCents: reservations.unitPriceCents,
        originalUnitPriceCents: reservations.originalUnitPriceCents,
        pickupCode: reservations.pickupCode,
        listingTitle: listings.title,
        pickupStart: listings.pickupStart,
        pickupEnd: listings.pickupEnd,
        vendorName: vendors.businessName,
        vendorAddress: vendors.address,
        vendorNeighborhood: vendors.neighborhood,
        vendorCity: vendors.city,
        vendorOwnerEmail: vendorOwner.email,
        consumerName: users.name,
        consumerEmail: users.email,
      })
      .from(reservations)
      .innerJoin(listings, eq(listings.id, reservations.listingId))
      .innerJoin(vendors, eq(vendors.id, reservations.vendorId))
      .innerJoin(users, eq(users.id, reservations.consumerId))
      .innerJoin(vendorOwner, eq(vendorOwner.id, vendors.userId))
      .where(eq(reservations.id, id))
      .limit(1);
    return rows[0] ?? null;
  },

  createPayment: async (input: NewPayment, executor: DbExecutor = db) =>
    (await executor.insert(payments).values(input).returning())[0],

  findPaymentByReference: async (reference: string, executor: DbExecutor = db) =>
    (await executor.select().from(payments).where(eq(payments.reference, reference)).for("update").limit(1))[0] ?? null,

  updatePayment: (id: string, patch: Partial<NewPayment>, executor: DbExecutor = db) =>
    executor.update(payments).set(patch).where(eq(payments.id, id)),

  staleInitializedPayments: (before: Date) =>
    db.select({ id: payments.id }).from(payments).where(and(eq(payments.status, "initialized"), lt(payments.createdAt, before))),

  listPayments: (limit = 100, q?: string) =>
    db
      .select({
        id: payments.id,
        reference: payments.reference,
        provider: payments.provider,
        amountCents: payments.amountCents,
        currency: payments.currency,
        status: payments.status,
        paidAt: payments.paidAt,
        createdAt: payments.createdAt,
        consumerName: users.name,
        vendorName: vendors.businessName,
        listingTitle: listings.title,
      })
      .from(payments)
      .innerJoin(reservations, eq(reservations.id, payments.reservationId))
      .innerJoin(users, eq(users.id, reservations.consumerId))
      .innerJoin(vendors, eq(vendors.id, reservations.vendorId))
      .innerJoin(listings, eq(listings.id, reservations.listingId))
      .where(q ? or(
        matchAnyText([payments.reference, sql`${payments.status}::text`, users.name, users.email, vendors.businessName, listings.title], q),
      ) : undefined)
      .orderBy(
        ...(q
          ? [
              searchRankOrder([payments.reference, sql`${payments.status}::text`, users.name, users.email, vendors.businessName, listings.title], q),
              desc(payments.createdAt),
            ]
          : [desc(payments.createdAt)]),
      )
      .limit(limit),
};
