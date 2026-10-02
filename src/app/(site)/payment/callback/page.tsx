import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, XCircle } from "lucide-react";
import { PickupQr } from "@/components/food/pickup-qr";
import { buttonClass } from "@/components/ui/primitives";
import { paymentService } from "@/modules/payment";
import { reservationService } from "@/modules/reservation";
import { ROUTES } from "@/shared/constants/endpoints";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Payment" };

/** Paystack redirects here with ?reference=… (also `trxref`). We verify server-side. */
export default async function PaymentCallbackPage({ searchParams }: { searchParams: Promise<{ reference?: string; trxref?: string }> }) {
  const params = await searchParams;
  const reference = params.reference ?? params.trxref;

  let paid = false;
  let pickupCode: string | null = null;
  let message = "We could not find that payment.";

  if (reference) {
    try {
      const result = await paymentService.confirm(reference);
      const reservation = await reservationService.byId(result.reservationId);
      paid = reservation?.status === "confirmed" || reservation?.status === "collected";
      pickupCode = paid ? reservation?.pickupCode ?? null : null;
      message = paid ? "Payment received — your food is reserved." : "Payment was not completed. Your reservation was released.";
    } catch (error) {
      message = (error as Error).message;
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      {paid ? <CheckCircle2 className="h-16 w-16 animate-pop text-brand-600" /> : <XCircle className="h-16 w-16 animate-pop text-red-500" />}
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-ink">{paid ? "You're all set!" : "Payment not completed"}</h1>
      <p className="mt-2 text-stone-500">{message}</p>
      {pickupCode && (
        <div className="mt-8">
          <PickupQr code={pickupCode} />
          <p className="mt-3 text-sm text-stone-500">Show this at pickup. You can also find it under My reservations.</p>
        </div>
      )}
      <div className="mt-8 flex gap-3">
        <Link href={ROUTES.account} className={buttonClass("primary")}>My reservations</Link>
        <Link href={ROUTES.explore} className={buttonClass("outline")}>Keep exploring</Link>
      </div>
    </main>
  );
}
