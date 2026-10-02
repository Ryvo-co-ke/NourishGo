"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, ShieldCheck } from "lucide-react";
import { FormMessage } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/primitives";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";
import { formatMoney } from "@/shared/utils";
import { useToast } from "@/components/ui/toast-provider";

const MAX_PER_ORDER = 5;

export function ReservePanel({
  listingId,
  rescuePriceCents,
  originalPriceCents,
  available,
  reservable,
  signedIn,
}: {
  listingId: string;
  rescuePriceCents: number;
  originalPriceCents: number;
  available: number;
  reservable: boolean;
  signedIn: boolean;
}) {
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const max = Math.min(available, MAX_PER_ORDER);

  useEffect(() => {
    const restoreReservationButton = () => setBusy(false);
    window.addEventListener("pageshow", restoreReservationButton);
    return () => window.removeEventListener("pageshow", restoreReservationButton);
  }, []);

  const reserve = async () => {
    if (!signedIn) {
      window.location.href = `${ROUTES.login}?next=${encodeURIComponent(window.location.pathname)}`;
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await apiRequest<{ authorizationUrl: string }>(API.reservations.create, "POST", { listingId, quantity });
      window.location.href = result.authorizationUrl;
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unable to start your reservation. Please try again.";
      if (message === "You cannot reserve your own listing.") {
        toast.error(message);
        setError(null);
      } else {
        setError(message);
      }
      setBusy(false);
    }
  };

  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-card">
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-extrabold text-brand-700">{formatMoney(rescuePriceCents)}</span>
        <span className="text-sm font-semibold text-stone-400 line-through">{formatMoney(originalPriceCents)}</span>
      </div>
      <p className="mt-1 text-sm text-stone-500">{reservable ? `${available} available · max ${MAX_PER_ORDER} per order` : "Not available right now"}</p>

      {reservable && (
        <>
          <div className="mt-5 flex items-center justify-between rounded-2xl bg-stone-50 p-2">
            <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow-sm disabled:opacity-40" disabled={quantity <= 1} aria-label="Decrease">
              <Minus className="h-4 w-4" />
            </button>
            <span className="text-lg font-extrabold">{quantity}</span>
            <button onClick={() => setQuantity((q) => Math.min(max, q + 1))} className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow-sm disabled:opacity-40" disabled={quantity >= max} aria-label="Increase">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-stone-500"><span>Original value</span><span className="line-through">{formatMoney(originalPriceCents * quantity)}</span></div>
            <div className="flex justify-between font-extrabold text-ink"><span>You pay</span><span>{formatMoney(rescuePriceCents * quantity)}</span></div>
            <div className="flex justify-between font-bold text-brand-700"><span>You save</span><span>{formatMoney((originalPriceCents - rescuePriceCents) * quantity)}</span></div>
          </div>
        </>
      )}

      <div className="mt-5 space-y-3">
        <FormMessage error={error} />
        <button onClick={reserve} disabled={!reservable || busy} className={`${buttonClass("primary", "lg")} w-full`}>
          {busy ? "Reserving…" : signedIn ? "Reserve & pay" : "Log in to reserve"}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-stone-400">
          <ShieldCheck className="h-3.5 w-3.5 text-brand-600" /> Secure checkout by Paystack · M-Pesa & card
        </p>
      </div>
    </div>
  );
}
