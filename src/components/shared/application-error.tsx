"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, ArrowLeft, Home, RefreshCw } from "lucide-react";
import { Logo, buttonClass } from "@/components/ui/primitives";
import { ROUTES } from "@/shared/constants/endpoints";

export function ApplicationError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught an error", error);
  }, [error]);

  return (
    <main className="relative grid min-h-[100dvh] place-items-center overflow-hidden bg-cream px-4 py-12">
      <div aria-hidden className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-200/50 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-accent-100/70 blur-3xl" />
      <section className="relative w-full max-w-xl text-center">
        <Link href={ROUTES.home} aria-label="NourishGo home" className="inline-flex">
          <Logo />
        </Link>
        <div className="mx-auto mt-10 grid h-16 w-16 place-items-center rounded-2xl bg-white text-accent-600 shadow-sm ring-1 ring-stone-200">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.24em] text-brand-700">A little hiccup</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">This page ran into a problem.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-stone-500">
          Your account and saved information are safe. Try loading the page again, or return to the home page.
        </p>
        {error.digest && <p className="mt-4 text-xs text-stone-400">Reference: {error.digest}</p>}
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className={buttonClass("primary")}>
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
          <Link href={ROUTES.home} className={buttonClass("outline")}>
            <Home className="h-4 w-4" /> Go to home
          </Link>
          <button type="button" onClick={() => window.history.back()} className={buttonClass("ghost")}>
            <ArrowLeft className="h-4 w-4" /> Go back
          </button>
        </div>
      </section>
    </main>
  );
}
