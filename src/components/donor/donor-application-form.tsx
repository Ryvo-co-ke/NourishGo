"use client";

import { useState, type FormEvent } from "react";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/primitives";
import { API } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";

export function DonorApplicationForm() {
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest(API.donors.apply, "POST", {
        name: form.get("name"),
        organization: form.get("organization"),
        email: form.get("email"),
        phone: form.get("phone"),
        donationType: form.get("donationType"),
        city: form.get("city"),
        details: form.get("details"),
      });
      setSubmitted(true);
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-brand-100 bg-brand-50 p-6" role="status">
        <h2 className="text-xl font-extrabold text-brand-900">Thank you for reaching out.</h2>
        <p className="mt-2 text-sm leading-6 text-brand-800">Our team has received your donor request and will contact you using the details you provided.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name"><Input name="name" autoComplete="name" required minLength={2} maxLength={120} /></Field>
        <Field label="Organization (optional)"><Input name="organization" autoComplete="organization" maxLength={160} /></Field>
        <Field label="Email"><Input name="email" type="email" autoComplete="email" required maxLength={254} /></Field>
        <Field label="Phone"><Input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={32} /></Field>
        <Field label="City / County"><Input name="city" required minLength={2} maxLength={80} /></Field>
        <Field label="What would you like to donate?">
          <Select name="donationType" defaultValue="surplus_food">
            <option value="surplus_food">Surplus food</option>
            <option value="funding">Funding</option>
            <option value="other">Other support</option>
          </Select>
        </Field>
      </div>
      <Field label="Tell us about your donation">
        <Textarea name="details" required minLength={10} maxLength={2000} placeholder="What can you contribute, and when might it be available?" />
      </Field>
      <FormMessage error={error} />
      <button type="submit" disabled={busy} className={`${buttonClass("primary", "lg")} w-full sm:w-auto`}>
        {busy ? "Submitting…" : "Send donor request"}
      </button>
    </form>
  );
}
