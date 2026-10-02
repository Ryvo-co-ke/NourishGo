"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/primitives";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";

export function ForgotPasswordForm({ onBack }: { onBack?: () => void } = {}) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setBusy(true);
    setError(null);
    try {
      await apiRequest(API.auth.forgotPassword, "POST", { email });
      setSent(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl bg-brand-50 p-6 text-center ring-1 ring-brand-100">
        <MailCheck className="mx-auto h-9 w-9 text-brand-600" />
        <p className="mt-3 font-extrabold text-ink">Check your inbox</p>
        <p className="mt-1 text-sm text-stone-600">If that email has an account, a reset link is on its way. It expires in under an hour.</p>
        {onBack ? (
          <button type="button" onClick={onBack} className={`${buttonClass("outline", "sm")} mt-5`}>Back to sign in</button>
        ) : (
          <Link href={ROUTES.login} className={`${buttonClass("outline", "sm")} mt-5`}>Back to sign in</Link>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Email"><Input name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></Field>
      <FormMessage error={error} />
      <button disabled={busy} className={`${buttonClass("primary", "lg")} w-full`}>{busy ? "Sending…" : "Send reset link"}</button>
      {onBack ? (
        <p className="text-center text-sm text-stone-500">
          Remembered it? <button type="button" onClick={onBack} className="font-bold text-brand-700 hover:underline">Sign in</button>
        </p>
      ) : (
        <p className="text-center text-sm text-stone-500">
          Remembered it? <Link href={ROUTES.login} className="font-bold text-brand-700 hover:underline">Sign in</Link>
        </p>
      )}
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password !== String(form.get("confirm"))) return setError("Those passwords don't match.");
    setBusy(true);
    setError(null);
    try {
      await apiRequest(API.auth.resetPassword, "POST", { token, password });
      setDone(true);
      setTimeout(() => (window.location.href = ROUTES.login), 1200);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <div className="rounded-2xl bg-red-50 p-6 text-center ring-1 ring-red-100">
        <p className="font-extrabold text-red-700">This link is incomplete</p>
        <p className="mt-1 text-sm text-red-600">Open the link straight from your email, or request a new one.</p>
        <Link href={ROUTES.forgotPassword} className={`${buttonClass("outline", "sm")} mt-5`}>Request a new link</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="New password" hint="At least 8 characters"><Input name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <Field label="Confirm new password"><Input name="confirm" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <FormMessage error={error} success={done ? "Password updated. Taking you to sign in…" : null} />
      <button disabled={busy || done} className={`${buttonClass("primary", "lg")} w-full`}>{busy ? "Updating…" : "Update password"}</button>
    </form>
  );
}
