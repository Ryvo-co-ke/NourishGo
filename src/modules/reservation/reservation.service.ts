import { z } from "zod";
import { db } from "@/db";
import {
  listingRepository,
  reservationRepository,
  vendorRepository,
} from "@/infrastructure/persistence/drizzle/repositories";
import { assertReservable, statusAfterStockChange } from "@/domain/listing/listing-policy";
import {
  MAX_ITEMS_PER_RESERVATION,
  RESERVATION_TRANSITIONS,
  calculateTotal,
  generatePickupCode,
  type ReservationStatus,
} from "@/domain/reservation/reservation-policy";
import { assertTransition } from "@/domain/shared/domain-error";
import type { CurrentUser } from "@/modules/auth";
import { SYSTEM_ACTOR, auditService } from "@/modules/audit";
import { appUrl, notificationService } from "@/modules/notification";
import { emailTemplates } from "@/modules/notification/email-templates";
import { paymentService } from "@/modules/payment";
import { env } from "@/shared/config/env";
import { ROUTES } from "@/shared/constants/endpoints";
import { Errors } from "@/shared/errors";
import { logger } from "@/shared/logger";
import { endReservation } from "./reservation-lifecycle";

export const createReservationSchema = z.object({
  listingId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(MAX_ITEMS_PER_RESERVATION),
});
export const verifyPickupSchema = z.object({ code: z.string().trim().toUpperCase().min(4).max(12) });

export const reservationService = {
  /** Holds stock atomically, then hands the buyer to the payment provider. */
  async create(user: CurrentUser, input: z.infer<typeof createReservationSchema>, origin: string) {
    const holdMinutes = env().RESERVATION_HOLD_MINUTES;
    const reservation = await db.transaction(async (tx) => {
      const listing = await listingRepository.findByIdForUpdate(input.listingId, tx);
      if (!listing) throw Errors.notFound("Listing");
      const vendor = await vendorRepository.findById(listing.vendorId);
      if (vendor?.userId === user.id) throw Errors.rule("You cannot reserve your own listing.");
      if (vendor?.status !== "approved") throw Errors.rule("This store is not accepting orders.");
      assertReservable(listing, input.quantity);

      const remaining = listing.quantityAvailable - input.quantity;
      await listingRepository.update(listing.id, { quantityAvailable: remaining, status: statusAfterStockChange(listing.status, remaining) }, tx);
      return reservationRepository.create(
        {
          consumerId: user.id,
          listingId: listing.id,
          vendorId: listing.vendorId,
          quantity: input.quantity,
          unitPriceCents: listing.rescuePriceCents,
          originalUnitPriceCents: listing.originalPriceCents,
          totalCents: calculateTotal(listing.rescuePriceCents, input.quantity),
          pickupCode: generatePickupCode(),
          holdExpiresAt: new Date(Date.now() + holdMinutes * 60_000),
        },
        tx,
      );
    });

    try {
      const intent = await paymentService.initialize(reservation, user, origin);
      return { reservationId: reservation.id, authorizationUrl: intent.authorizationUrl };
    } catch (error) {
      await db.transaction((tx) => endReservation(tx, reservation, "cancelled"));
      throw error;
    }
  },

  async cancel(user: CurrentUser, reservationId: string) {
    return db.transaction(async (tx) => {
      const reservation = await reservationRepository.findByIdForUpdate(reservationId, tx);
      if (!reservation || reservation.consumerId !== user.id) throw Errors.notFound("Reservation");
      if (reservation.status !== "pending_payment") {
        throw Errors.rule("Paid reservations can only be cancelled through support so we can refund you.");
      }
      return endReservation(tx, reservation, "cancelled");
    });
  },

  /** Vendor confirms handover by entering / scanning the buyer's pickup code. */
  async verifyPickup(user: CurrentUser, code: string) {
    const vendor = await vendorRepository.findByUserId(user.id);
    if (!vendor) throw Errors.forbidden();
    return db.transaction(async (tx) => {
      const reservation = await reservationRepository.findByPickupCode(code, tx);
      if (!reservation || reservation.vendorId !== vendor.id) throw Errors.notFound("Reservation with that code");
      if (reservation.status === "pending_payment") throw Errors.rule("This reservation has not been paid yet.");
      assertTransition(RESERVATION_TRANSITIONS, reservation.status, "collected", "Reservation");
      const updated = await reservationRepository.update(reservation.id, { status: "collected", collectedAt: new Date() }, tx);
      await auditService.record(user, "reservation.collected", { type: "reservation", id: reservation.id }, { code }, tx);

      const view = await reservationRepository.findNotificationView(reservation.id, tx);
      if (view) {
        notificationService.dispatch(
          emailTemplates.pickupCollected(view.consumerEmail, {
            name: view.consumerName,
            listingTitle: view.listingTitle,
            vendorName: view.vendorName,
            quantity: view.quantity,
            totalCents: view.totalCents,
            savedCents: (view.originalUnitPriceCents - view.unitPriceCents) * view.quantity,
            impactUrl: appUrl(ROUTES.impact),
          }),
        );
      }
      return updated;
    });
  },

  /** Run by the worker: releases unpaid holds and closes missed pickups. */
  async expireStale() {
    const due = await reservationRepository.findExpirable(new Date());
    let expired = 0;
    for (const { id } of due) {
      try {
        await db.transaction(async (tx) => {
          const reservation = await reservationRepository.findByIdForUpdate(id, tx);
          if (reservation && (reservation.status === "pending_payment" || reservation.status === "confirmed")) {
            await endReservation(tx, reservation, "expired");
            expired++;
          }
        });
      } catch (error) {
        logger.error("Failed to expire reservation", { id, error: String(error) });
      }
    }
    if (expired) await auditService.record(SYSTEM_ACTOR, "reservation.expired_batch", { type: "reservation" }, { count: expired });
    return expired;
  },

  byId: (id: string) => reservationRepository.findById(id),
  mine: (userId: string) => reservationRepository.list({ consumerId: userId }),
  forVendor: (vendorId: string, statuses?: ReservationStatus[], q?: string) => reservationRepository.list({ vendorId, statuses, q }),
  all: (q?: string) => reservationRepository.list({ limit: 200, q }),
  listPayments: (q?: string) => reservationRepository.listPayments(100, q),
};
