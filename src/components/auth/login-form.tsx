"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/primitives";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";
import { safeRedirectPath } from "@/shared/utils";

/** Shared by consumer, vendor and admin sign-in – the server decides where each role lands. */
export function LoginForm({
  next,
  showRegister = true,
  showForgot = true,
  hint,
  onForgotPassword,
}: {
  next?: string;
  showRegister?: boolean;
  showForgot?: boolean;
  hint?: string;
  onForgotPassword?: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    try {
      const result = await apiRequest<{ redirectTo: string }>(API.auth.login, "POST", {
        email: form.get("email"),
        password: form.get("password"),
      });
      window.location.href = safeRedirectPath(next, result.redirectTo);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Email"><Input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></Field>
      <div>
        <Field label="Password"><Input name="password" type="password" autoComplete="current-password" required placeholder="••••••••" /></Field>
        {showForgot && (
          onForgotPassword ? (
            <button type="button" onClick={onForgotPassword} className="mt-1.5 text-xs font-bold text-stone-500 hover:text-brand-700">
              Forgot your password?
            </button>
          ) : (
            <Link href={ROUTES.forgotPassword} className="mt-1.5 inline-block text-xs font-bold text-stone-500 hover:text-brand-700">
              Forgot your password?
            </Link>
          )
        )}
      </div>
      <FormMessage error={error} />
      <button type="submit" disabled={busy} className={`${buttonClass("primary", "lg")} w-full`}>{busy ? "Signing in…" : "Sign in"}</button>
      {hint && <p className="rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs leading-relaxed text-brand-800">{hint}</p>}
      {showRegister && (
        <p className="text-center text-sm text-stone-500">
          New to NourishGo? <Link href={ROUTES.register} className="font-bold text-brand-700 hover:underline">Create an account</Link>
        </p>
      )}
    </form>
  );
}
