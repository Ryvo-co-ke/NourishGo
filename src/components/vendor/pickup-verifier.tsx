"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, ScanLine } from "lucide-react";
import { FormMessage } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/primitives";
import { API } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";

export function PickupVerifier() {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{ quantity: number; pickupCode: string } | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setConfirmed(null);
    try {
      setConfirmed(await apiRequest(API.reservations.verifyPickup, "POST", { code }));
      setCode("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700"><ScanLine className="h-7 w-7" /></span>
      <h2 className="mt-4 text-xl font-extrabold text-ink">Enter pickup code</h2>
      <p className="mt-1 text-sm text-stone-500">Type the 6-character code under the customer&apos;s QR (or scan it with any QR app).</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
          maxLength={12}
          autoFocus
          placeholder="ABC123"
          className="w-full rounded-2xl border-2 border-stone-200 px-4 py-4 text-center font-mono text-2xl font-extrabold tracking-[0.4em] text-brand-800 outline-none focus:border-brand-500"
        />
        <FormMessage error={error} />
        <button disabled={busy || code.length < 4} className={`${buttonClass("primary", "lg")} w-full`}>{busy ? "Checking…" : "Confirm handover"}</button>
      </form>
      {confirmed && (
        <div className="mt-6 animate-pop rounded-2xl bg-brand-50 p-4 text-brand-800">
          <CheckCircle2 className="mx-auto h-8 w-8" />
          <p className="mt-2 font-extrabold">Collected! Hand over {confirmed.quantity} item{confirmed.quantity > 1 ? "s" : ""}.</p>
          <p className="text-xs">Code {confirmed.pickupCode}</p>
        </div>
      )}
    </div>
  );
}
