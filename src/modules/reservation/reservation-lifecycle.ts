import type { DbExecutor } from "@/db";
import type { ReservationRow } from "@/db/schema";
import { listingRepository, reservationRepository } from "@/infrastructure/persistence/drizzle/repositories";
import { statusAfterStockChange } from "@/domain/listing/listing-policy";
import { assertTransition } from "@/domain/shared/domain-error";
import {
  RESERVATION_TRANSITIONS,
  STOCK_HOLDING_STATUSES,
  type ReservationStatus,
} from "@/domain/reservation/reservation-policy";

/**
 * Ends a reservation and returns its stock to the listing.
 * Shared by cancellations, failed payments and the expiry worker.
 * Must run inside a transaction.
 */
export async function endReservation(
  tx: DbExecutor,
  reservation: ReservationRow,
  status: Extract<ReservationStatus, "cancelled" | "expired">,
) {
  assertTransition(RESERVATION_TRANSITIONS, reservation.status, status, "Reservation");
  if (STOCK_HOLDING_STATUSES.includes(reservation.status)) {
    const listing = await listingRepository.findByIdForUpdate(reservation.listingId, tx);
    if (listing) {
      // Never let a restored hold exceed the amount the vendor listed.
      const remaining = Math.min(listing.quantityTotal, listing.quantityAvailable + reservation.quantity);
      const stillOpen = listing.pickupEnd.getTime() > Date.now();
      await listingRepository.update(
        listing.id,
        {
          quantityAvailable: remaining,
          status: stillOpen ? statusAfterStockChange(listing.status, remaining) : listing.status,
        },
        tx,
      );
    }
  }
  return reservationRepository.update(
    reservation.id,
    { status, cancelledAt: status === "cancelled" ? new Date() : reservation.cancelledAt },
    tx,
  );
}
