"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/primitives";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";
import { safeRedirectPath } from "@/shared/utils";

export function AccountFields() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" className="sm:col-span-2"><Input name="name" required autoComplete="name" placeholder="Wanjiku Kamau" /></Field>
      <Field label="Email"><Input name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></Field>
      <Field label="Phone (M-Pesa)"><Input name="phone" autoComplete="tel" placeholder="2547XXXXXXXX" /></Field>
      <Field label="Password" hint="At least 8 characters" className="sm:col-span-2"><Input name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
    </div>
  );
}

export function readAccount(form: FormData) {
  return { name: form.get("name"), email: form.get("email"), phone: form.get("phone"), password: form.get("password") };
}

export function RegisterForm({ showLogin = true, next }: { showLogin?: boolean; next?: string }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await apiRequest<{ redirectTo: string }>(API.auth.register, "POST", readAccount(new FormData(event.currentTarget)));
      window.location.href = safeRedirectPath(next, result.redirectTo);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <AccountFields />
      <FormMessage error={error} />
      <button type="submit" disabled={busy} className={`${buttonClass("primary", "lg")} w-full`}>{busy ? "Creating account…" : "Create account"}</button>
      {showLogin && (
        <p className="text-center text-sm text-stone-500">
          Already have an account? <Link href={ROUTES.login} className="font-bold text-brand-700 hover:underline">Sign in</Link>
        </p>
      )}
    </form>
  );
}
