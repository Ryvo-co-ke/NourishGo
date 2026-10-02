import { db } from "@/db";
import type { ReservationRow } from "@/db/schema";
import { reservationRepository, notificationRepository } from "@/infrastructure/persistence/drizzle/repositories";
import { getPaymentGateway } from "@/infrastructure/payments";
import { generateReference } from "@/domain/reservation/reservation-policy";
import { SYSTEM_ACTOR, auditService } from "@/modules/audit";
import { appUrl, notificationService } from "@/modules/notification";
import { emailTemplates } from "@/modules/notification/email-templates";
import { endReservation } from "@/modules/reservation/reservation-lifecycle";
import { env } from "@/shared/config/env";
import { ROUTES } from "@/shared/constants/endpoints";
import { Errors } from "@/shared/errors";
import { logger } from "@/shared/logger";

export type PaymentOutcome = "paid" | "failed" | "already_processed";

export const paymentService = {
  async initialize(reservation: ReservationRow, payer: { email: string }, origin: string) {
    const gateway = getPaymentGateway();
    const reference = generateReference();
    const currency = env().PAYSTACK_CURRENCY;
    const payment = await reservationRepository.createPayment({
      reservationId: reservation.id,
      provider: gateway.name,
      reference,
      amountCents: reservation.totalCents,
      currency,
    });
    const intent = await gateway.initialize({
      reference,
      email: payer.email,
      amountCents: reservation.totalCents,
      currency,
      callbackUrl: `${origin}${ROUTES.paymentCallback}`,
      metadata: { reservationId: reservation.id },
    });
    await reservationRepository.updatePayment(payment.id, { authorizationUrl: intent.authorizationUrl });
    return intent;
  },

  /** Idempotent: safe to call from the redirect callback and the webhook at the same time. */
  async confirm(reference: string): Promise<{ outcome: PaymentOutcome; reservationId: string }> {
    const gateway = getPaymentGateway();
    const verification = await gateway.verify(reference);
    // Set inside the transaction, emailed after it commits.
    let confirmedReservationId: string | null = null;

    const result = await db.transaction(async (tx) => {
      const payment = await reservationRepository.findPaymentByReference(reference, tx);
      if (!payment) throw Errors.notFound("Payment");
      if (payment.status !== "initialized") return { outcome: "already_processed" as const, reservationId: payment.reservationId };

      const reservation = await reservationRepository.findByIdForUpdate(payment.reservationId, tx);
      if (!reservation) throw Errors.notFound("Reservation");

      const amountMatches = verification.amountCents === null || verification.amountCents === payment.amountCents;
      const paid = verification.status === "success" && amountMatches;

      await reservationRepository.updatePayment(
        payment.id,
        { status: paid ? "success" : "failed", paidAt: paid ? verification.paidAt ?? new Date() : null, rawPayload: verification.raw as object },
        tx,
      );

      if (!paid) {
        if (reservation.status === "pending_payment") await endReservation(tx, reservation, "cancelled");
        await auditService.record(SYSTEM_ACTOR, "payment.failed", { type: "payment", id: payment.id }, { reference, amountMatches }, tx);
        return { outcome: "failed" as const, reservationId: reservation.id };
      }

      if (reservation.status === "pending_payment") {
        await reservationRepository.update(reservation.id, { status: "confirmed" }, tx);
        await notificationRepository.create(
          { userId: reservation.consumerId, title: "Reservation confirmed", body: `Show code ${reservation.pickupCode} at pickup.`, href: ROUTES.account },
          tx,
        );
      } else {
        // Paid after the hold lapsed – needs a manual refund.
        logger.warn("Payment received for inactive reservation", { reference, status: reservation.status });
        await auditService.record(SYSTEM_ACTOR, "payment.needs_refund", { type: "payment", id: payment.id }, { reference, reservationStatus: reservation.status }, tx);
      }
      await auditService.record(SYSTEM_ACTOR, "payment.succeeded", { type: "payment", id: payment.id }, { reference, amountCents: payment.amountCents }, tx);
      confirmedReservationId = reservation.status === "pending_payment" ? reservation.id : null;
      return { outcome: "paid" as const, reservationId: reservation.id };
    });

    if (confirmedReservationId) await sendConfirmationEmails(confirmedReservationId);
    return result;
  },

  async handleWebhook(rawBody: string, signature: string | null) {
    const gateway = getPaymentGateway();
    if (!gateway.isValidWebhook(rawBody, signature)) throw Errors.forbidden("Invalid webhook signature.");
    const event = JSON.parse(rawBody) as { event?: string; data?: { reference?: string } };
    if (event.event === "charge.success" && event.data?.reference) {
      await paymentService.confirm(event.data.reference);
    }
  },

  list: (q?: string) => reservationRepository.listPayments(100, q),
};

/** Buyer receipt with the pickup code, plus a heads-up for the vendor. */
async function sendConfirmationEmails(reservationId: string) {
  const view = await reservationRepository.findNotificationView(reservationId);
  if (!view) return;

  notificationService.dispatch(
    emailTemplates.reservationConfirmed(view.consumerEmail, {
      name: view.consumerName,
      listingTitle: view.listingTitle,
      vendorName: view.vendorName,
      address: `${view.vendorAddress}, ${view.vendorNeighborhood}, ${view.vendorCity}`,
      pickupStart: view.pickupStart,
      pickupEnd: view.pickupEnd,
      quantity: view.quantity,
      totalCents: view.totalCents,
      pickupCode: view.pickupCode,
      accountUrl: appUrl(ROUTES.account),
    }),
  );

  notificationService.dispatch(
    emailTemplates.vendorNewOrder(view.vendorOwnerEmail, {
      businessName: view.vendorName,
      listingTitle: view.listingTitle,
      quantity: view.quantity,
      buyerName: view.consumerName,
      totalCents: view.totalCents,
      ordersUrl: appUrl(ROUTES.vendor.orders),
    }),
  );
}
