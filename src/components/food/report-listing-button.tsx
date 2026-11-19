"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Flag, X } from "lucide-react";
import { buttonClass } from "@/components/ui/primitives";
import { API } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";

const REASONS = [
  "The food or listing description seems misleading",
  "The listing appears unsafe or spoiled",
  "The price or quantity looks incorrect",
  "The photo does not match the food",
  "This listing may be fraudulent",
  "Other concern",
] as const;

export function ReportListingButton({ listingId, listingTitle }: { listingId: string; listingTitle: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const detailRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open, busy]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selectedReason = reason === "Other concern" ? details.trim() : reason;
    if (selectedReason.length < 5) {
      setError(reason === "Other concern" ? "Please describe your concern in at least 5 characters." : "Choose the concern that best describes this listing.");
      if (reason === "Other concern") detailRef.current?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await apiRequest(API.listings.flag(listingId), "POST", { reason: selectedReason });
      setSubmitted(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    if (busy) return;
    setOpen(false);
    if (submitted) {
      setSubmitted(false);
      setReason("");
      setDetails("");
      setError(null);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={buttonClass("ghost", "sm")}>
        <Flag className="h-3.5 w-3.5" /> Report this listing
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onCancel={(event) => {
          if (busy) event.preventDefault();
          else setOpen(false);
        }}
        onClick={(event) => { if (event.target === dialogRef.current) close(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl border border-stone-200 bg-white p-0 text-ink shadow-pop backdrop:bg-ink/45"
        aria-labelledby="report-listing-title"
      >
        {submitted ? (
          <div className="p-6 text-center sm:p-8">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700"><CheckCircle2 className="h-6 w-6" /></span>
            <h2 id="report-listing-title" className="mt-4 text-xl font-extrabold">Thanks for looking out</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-500">Our team will review your report. Your feedback helps keep food rescues safe and trustworthy.</p>
            <button type="button" onClick={close} className={`${buttonClass("primary")} mt-6`}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700"><AlertTriangle className="h-5 w-5" /></span>
                <div>
                  <h2 id="report-listing-title" className="text-lg font-extrabold">Report a listing</h2>
                  <p className="mt-1 text-sm leading-relaxed text-stone-500">Let us know what concerns you about <span className="font-semibold text-stone-700">{listingTitle}</span>. Our food-safety team will review it.</p>
                </div>
              </div>
              <button type="button" onClick={close} disabled={busy} aria-label="Close report dialog" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-stone-500 transition hover:bg-stone-100 disabled:opacity-50">
                <X className="h-4 w-4" />
              </button>
            </div>

            <fieldset className="mt-6 space-y-2">
              <legend className="mb-2 text-sm font-bold text-stone-700">What should we review?</legend>
              {REASONS.map((option) => (
                <label key={option} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-sm transition ${reason === option ? "border-brand-500 bg-brand-50" : "border-stone-200 hover:border-stone-300"}`}>
                  <input type="radio" name="report-reason" value={option} checked={reason === option} onChange={() => { setReason(option); setError(null); }} className="mt-0.5 accent-brand-700" />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
            {reason === "Other concern" && (
              <label className="mt-4 block">
                <span className="mb-1.5 block text-sm font-bold text-stone-700">Tell us a little more</span>
                <textarea ref={detailRef} value={details} onChange={(event) => { setDetails(event.target.value); setError(null); }} rows={3} maxLength={500} placeholder="Describe what you noticed so we can investigate." className="w-full resize-y rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100" />
                <span className="mt-1 block text-right text-xs text-stone-400">{details.length}/500</span>
              </label>
            )}
            {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">{error}</p>}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={close} disabled={busy} className={buttonClass("outline")}>Cancel</button>
              <button type="submit" disabled={busy} className={buttonClass("primary")}>{busy ? "Sending report…" : "Send report"}</button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-stone-400">Please report genuine safety or accuracy concerns. Reports are reviewed confidentially by our team.</p>
          </form>
        )}
      </dialog>
    </>
  );
}
