import { eq, sql } from "drizzle-orm";
import { db } from "../../../db";
import {
  auditLogs,
  listingFlags,
  listingImages,
  listings,
  notifications,
  payments,
  reservations,
  users,
  vendors,
} from "../../../db/schema";
import { passwordHasher } from "../../auth/password";
import { generatePickupCode, generateReference } from "../../../domain/reservation/reservation-policy";
import { slugify } from "../../../shared/utils";
import { SEED_ADMINS, SEED_CONSUMERS, SEED_FLAG_REASONS, SEED_PASSWORDS, SEED_VENDORS } from "./seed-data";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Small deterministic PRNG so every seed run produces the same shape of data. */
function rng(seed = 42) {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}

export async function resetDatabase() {
  await db.execute(sql`truncate table audit_logs, notifications, payments, reservations, listing_flags, favorites, listing_images, food_listings, vendors, users restart identity cascade`);
}

export async function isSeeded() {
  const marker = await db.select({ id: users.id }).from(users).where(eq(users.email, SEED_VENDORS[0].email)).limit(1);
  return marker.length > 0;
}

export async function seedDatabase(): Promise<{ users: number; listings: number; reservations: number }> {
  const random = rng();
  const now = Date.now();
  const [adminHash, vendorHash, consumerHash] = await Promise.all([
    passwordHasher.hash(SEED_PASSWORDS.admin),
    passwordHasher.hash(SEED_PASSWORDS.vendor),
    passwordHasher.hash(SEED_PASSWORDS.consumer),
  ]);

  return db.transaction(async (tx) => {
    const admins = await tx
      .insert(users)
      .values(SEED_ADMINS.map((a) => ({ name: a.name, email: a.email, passwordHash: adminHash, role: "admin" as const, adminRole: a.adminRole })))
      .returning();

    const consumers = await tx
      .insert(users)
      .values(SEED_CONSUMERS.map((c) => ({ ...c, passwordHash: consumerHash, role: "consumer" as const })))
      .returning();

    let listingCount = 0;
    const activeListings: { id: string; vendorId: string; rescue: number; original: number }[] = [];
    const historical: { id: string; vendorId: string; rescue: number; original: number; end: number }[] = [];

    for (const [index, seed] of SEED_VENDORS.entries()) {
      const [owner] = await tx
        .insert(users)
        .values({ name: seed.owner, email: seed.email, passwordHash: vendorHash, role: "vendor", phone: `25472200${String(index).padStart(4, "0")}` })
        .returning();
      const [vendor] = await tx
        .insert(vendors)
        .values({
          userId: owner.id,
          businessName: seed.businessName,
          slug: slugify(seed.businessName),
          businessType: seed.businessType,
          description: seed.description,
          coverUrl: seed.cover,
          address: seed.address,
          neighborhood: seed.neighborhood,
          city: seed.city,
          phone: owner.phone,
          licenseNumber: `NCC-FH-${2026}${String(1000 + index)}`,
          status: seed.status,
          isVerified: seed.verified ?? false,
          statusReason: seed.statusReason ?? null,
          rating: seed.rating,
          ratingCount: seed.rating ? Math.floor(20 + random() * 300) : 0,
          approvedAt: seed.status === "approved" ? new Date(now - (30 + index) * DAY) : null,
          createdAt: new Date(now - (40 + index) * DAY),
        })
        .returning();

      for (const [i, item] of seed.listings.entries()) {
        const start = now - HOUR + i * 2 * HOUR;
        const end = start + (4 + Math.floor(random() * 30)) * HOUR;
        const sold = Math.floor(random() * Math.min(3, item.qty));
        const [listing] = await tx
          .insert(listings)
          .values({
            vendorId: vendor.id,
            title: item.title,
            slug: `${slugify(item.title)}-${vendor.slug.slice(0, 12)}`,
            description: item.description,
            category: item.category,
            originalPriceCents: item.original * 100,
            rescuePriceCents: item.rescue * 100,
            quantityTotal: item.qty,
            quantityAvailable: item.qty - sold,
            pickupStart: new Date(start),
            pickupEnd: new Date(end),
            dietaryTags: item.dietary ?? [],
            allergens: item.allergens ?? [],
            createdAt: new Date(now - Math.floor(random() * 10) * HOUR),
          })
          .returning();
        await tx.insert(listingImages).values(item.images.map((url, position) => ({ listingId: listing.id, url, altText: item.title, position })));
        activeListings.push({ id: listing.id, vendorId: vendor.id, rescue: item.rescue * 100, original: item.original * 100 });
        listingCount++;

        // A past copy of every listing gives the dashboards two weeks of history.
        const pastEnd = now - (1 + Math.floor(random() * 13)) * DAY;
        const [past] = await tx
          .insert(listings)
          .values({
            vendorId: vendor.id,
            title: item.title,
            slug: `${slugify(item.title)}-${vendor.slug.slice(0, 12)}-past`,
            description: item.description,
            category: item.category,
            originalPriceCents: item.original * 100,
            rescuePriceCents: item.rescue * 100,
            quantityTotal: item.qty,
            quantityAvailable: 0,
            pickupStart: new Date(pastEnd - 5 * HOUR),
            pickupEnd: new Date(pastEnd),
            status: "expired",
            dietaryTags: item.dietary ?? [],
            allergens: item.allergens ?? [],
            createdAt: new Date(pastEnd - 8 * HOUR),
          })
          .returning();
        await tx.insert(listingImages).values({ listingId: past.id, url: item.images[0], altText: item.title, position: 0 });
        historical.push({ id: past.id, vendorId: vendor.id, rescue: item.rescue * 100, original: item.original * 100, end: pastEnd });
        listingCount++;
      }
    }

    // ---- Reservations & payments ---------------------------------------------
    let reservationCount = 0;
    const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];

    async function book(
      listing: { id: string; vendorId: string; rescue: number; original: number },
      status: "collected" | "confirmed" | "pending_payment" | "cancelled" | "expired",
      createdAt: number,
    ) {
      const consumer = pick(consumers);
      const quantity = 1 + Math.floor(random() * 2);
      const total = listing.rescue * quantity;
      const [reservation] = await tx
        .insert(reservations)
        .values({
          consumerId: consumer.id,
          listingId: listing.id,
          vendorId: listing.vendorId,
          quantity,
          unitPriceCents: listing.rescue,
          originalUnitPriceCents: listing.original,
          totalCents: total,
          status,
          pickupCode: generatePickupCode(),
          holdExpiresAt: new Date(createdAt + 15 * 60_000),
          collectedAt: status === "collected" ? new Date(createdAt + 3 * HOUR) : null,
          cancelledAt: status === "cancelled" ? new Date(createdAt + 10 * 60_000) : null,
          createdAt: new Date(createdAt),
        })
        .returning();
      // Seeded live reservations must hold stock exactly like the production use case.
      if (status === "pending_payment" || status === "confirmed") {
        await tx
          .update(listings)
          .set({ quantityAvailable: sql`greatest(0, ${listings.quantityAvailable} - ${quantity})` })
          .where(eq(listings.id, listing.id));
      }

      const paid = status === "collected" || status === "confirmed" || status === "expired";
      await tx.insert(payments).values({
        reservationId: reservation.id,
        provider: "paystack",
        reference: generateReference("SEED"),
        amountCents: total,
        status: paid ? "success" : status === "cancelled" ? "failed" : "initialized",
        paidAt: paid ? new Date(createdAt + 2 * 60_000) : null,
        createdAt: new Date(createdAt),
      });
      reservationCount++;
    }

    for (const listing of historical) {
      const orders = 2 + Math.floor(random() * 4);
      for (let i = 0; i < orders; i++) await book(listing, i === orders - 1 && random() > 0.7 ? "expired" : "collected", listing.end - (4 - i * 0.5) * HOUR);
    }
    for (const listing of activeListings.slice(0, 14)) {
      await book(listing, random() > 0.35 ? "confirmed" : "pending_payment", now - Math.floor(random() * 50) * 60_000);
    }
    for (const listing of activeListings.slice(14, 18)) await book(listing, "cancelled", now - 5 * HOUR);

    // ---- Moderation, notifications, audit -----------------------------------
    await tx.insert(listingFlags).values(
      SEED_FLAG_REASONS.map((reason, i) => ({ listingId: activeListings[(i * 5) % activeListings.length].id, reporterId: consumers[i].id, reason })),
    );
    await tx.insert(notifications).values(
      consumers.slice(0, 5).map((c) => ({ userId: c.id, title: "Welcome to NourishGo 🌱", body: "Your first rescue is waiting — check what's ending soon near you." })),
    );
    await tx.insert(auditLogs).values([
      { actorId: admins[0].id, actorLabel: `${admins[0].name} <${admins[0].email}>`, action: "vendor.approve", entityType: "vendor", metadata: { seeded: true } },
      { actorId: admins[0].id, actorLabel: `${admins[0].name} <${admins[0].email}>`, action: "vendor.reject", entityType: "vendor", metadata: { reason: "Expired certificate" } },
      { actorId: null, actorLabel: "System", action: "system.seeded", entityType: "system", metadata: { listings: listingCount, reservations: reservationCount } },
    ]);

    return { users: admins.length + consumers.length + SEED_VENDORS.length, listings: listingCount, reservations: reservationCount };
  });
}
