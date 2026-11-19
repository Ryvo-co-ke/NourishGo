import { and, desc, eq, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { listings, payments, reservations, users, vendors } from "@/db/schema";
import { matchAnyText, searchRankOrder } from "./search-utils";

export const portalSearchRepository = {
  listings: (terms: string[], vendorId?: string) => {
    const conditions: SQL[] = [matchAnyText(
      [listings.title, sql`${listings.category}::text`, vendors.businessName, vendors.neighborhood, vendors.city],
      terms.join(" "),
    )!];
    if (vendorId) conditions.push(eq(listings.vendorId, vendorId));
    return db
      .select({
        id: listings.id,
        title: listings.title,
        slug: listings.slug,
        category: listings.category,
        status: listings.status,
        vendorName: vendors.businessName,
        neighborhood: vendors.neighborhood,
        createdAt: listings.createdAt,
      })
      .from(listings)
      .innerJoin(vendors, eq(vendors.id, listings.vendorId))
      .where(and(...conditions))
      .orderBy(
        searchRankOrder([listings.title, sql`${listings.category}::text`, vendors.businessName, vendors.neighborhood, vendors.city], terms.join(" ")),
        desc(listings.createdAt),
      )
      .limit(30);
  },

  vendors: (terms: string[]) =>
    db
      .select({
        id: vendors.id,
        title: vendors.businessName,
        status: vendors.status,
        neighborhood: vendors.neighborhood,
        city: vendors.city,
        ownerName: users.name,
        ownerEmail: users.email,
      })
      .from(vendors)
      .innerJoin(users, eq(users.id, vendors.userId))
      .where(matchAnyText(
        [vendors.businessName, sql`${vendors.businessType}::text`, vendors.address, vendors.neighborhood, vendors.city, vendors.licenseNumber, sql`${vendors.status}::text`, users.name, users.email],
        terms.join(" "),
      ))
      .orderBy(
        searchRankOrder(
          [vendors.businessName, sql`${vendors.businessType}::text`, vendors.address, vendors.neighborhood, vendors.city, vendors.licenseNumber, sql`${vendors.status}::text`, users.name, users.email],
          terms.join(" "),
        ),
        desc(vendors.createdAt),
      )
      .limit(30),

  reservations: (terms: string[], vendorId?: string) => {
    const conditions: SQL[] = [matchAnyText(
      [reservations.pickupCode, sql`${reservations.status}::text`, listings.title, vendors.businessName, users.name, users.email],
      terms.join(" "),
    )!];
    if (vendorId) conditions.push(eq(reservations.vendorId, vendorId));
    return db
      .select({
        id: reservations.id,
        title: reservations.pickupCode,
        status: reservations.status,
        listingTitle: listings.title,
        vendorName: vendors.businessName,
        consumerName: users.name,
        createdAt: reservations.createdAt,
      })
      .from(reservations)
      .innerJoin(listings, eq(listings.id, reservations.listingId))
      .innerJoin(vendors, eq(vendors.id, reservations.vendorId))
      .innerJoin(users, eq(users.id, reservations.consumerId))
      .where(and(...conditions))
      .orderBy(
        searchRankOrder([reservations.pickupCode, sql`${reservations.status}::text`, listings.title, vendors.businessName, users.name, users.email], terms.join(" ")),
        desc(reservations.createdAt),
      )
      .limit(30);
  },

  users: (terms: string[]) =>
    db
      .select({
        id: users.id,
        title: users.name,
        email: users.email,
        role: users.role,
        status: users.status,
      })
      .from(users)
      .where(matchAnyText([users.name, users.email, users.phone, sql`${users.role}::text`, sql`${users.adminRole}::text`, sql`${users.status}::text`], terms.join(" ")))
      .orderBy(searchRankOrder([users.name, users.email, users.phone, sql`${users.role}::text`, sql`${users.adminRole}::text`, sql`${users.status}::text`], terms.join(" ")), desc(users.createdAt))
      .limit(30),

  payments: (terms: string[]) =>
    db
      .select({
        id: payments.id,
        title: payments.reference,
        status: payments.status,
        consumerName: users.name,
        vendorName: vendors.businessName,
        listingTitle: listings.title,
        createdAt: payments.createdAt,
      })
      .from(payments)
      .innerJoin(reservations, eq(reservations.id, payments.reservationId))
      .innerJoin(users, eq(users.id, reservations.consumerId))
      .innerJoin(vendors, eq(vendors.id, reservations.vendorId))
      .innerJoin(listings, eq(listings.id, reservations.listingId))
      .where(matchAnyText([payments.reference, sql`${payments.status}::text`, users.name, users.email, vendors.businessName, listings.title], terms.join(" ")))
      .orderBy(
        searchRankOrder([payments.reference, sql`${payments.status}::text`, users.name, users.email, vendors.businessName, listings.title], terms.join(" ")),
        desc(payments.createdAt),
      )
      .limit(30),
};
