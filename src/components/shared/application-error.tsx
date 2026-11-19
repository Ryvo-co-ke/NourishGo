"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Home, RefreshCw } from "lucide-react";

import { Logo } from "@/components/ui/primitives";
import { ROUTES } from "@/shared/constants/endpoints";

interface ApplicationErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export function ApplicationError({ error, reset }: ApplicationErrorProps) {
  useEffect(() => {
    console.error("Application error boundary caught an error:", error);
  }, [error]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#FBFAF4] px-4 py-20">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#AED9BD]/60 blur-[48px]" aria-hidden />
      <div className="pointer-events-none absolute -right-24 top-40 h-72 w-72 rounded-full bg-[#FFE7CC]/70 blur-[48px]" aria-hidden />

      <section className="relative z-10 mx-auto flex w-full max-w-[1152px] flex-col items-center text-center">
        <Link href={ROUTES.home} className="inline-block transition-transform hover:scale-105" aria-label="Go to Home">
          <Logo />
        </Link>

        <p className="mt-10 text-[12px] font-extrabold uppercase tracking-[0.3em] text-[#0A4D27]">
          A little hiccup
        </p>

        <h1 className="mt-4 text-[3rem] font-extrabold leading-[1.1] tracking-[-0.025em] text-[#10231A] sm:text-[3.75rem] lg:text-[4.5rem]">
          This page got
          <span className="relative mx-[12px] inline-block">
            stuck
            <svg viewBox="0 0 160 14" className="absolute bottom-[-4px] left-0 w-full" aria-hidden>
              <path d="M4 10 C 50 2, 110 2, 156 8" stroke="#F28C28" strokeWidth="7" fill="none" strokeLinecap="round" />
            </svg>
          </span>
          .
        </h1>

        <p className="mx-auto mt-6 max-w-[576px] text-[16px] leading-[1.625] text-[#737373] sm:text-[18px]">
          Your account and saved information are safe. Try loading the page again, or head back home.
        </p>

        {error.digest && (
          <p className="mt-4 rounded-md bg-[#f5f5f4] px-3 py-1.5 text-[12px] font-medium text-[#737373]">
            Reference ID: {error.digest}
          </p>
        )}

        <div className="mt-10 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#0B5E2E] bg-[#0B5E2E] px-[28px] py-[14px] text-[14px] font-extrabold text-white transition-all hover:border-[#0A4D27] hover:bg-[#0A4D27] hover:shadow-sm sm:w-auto"
          >
            <RefreshCw className="h-4 w-4" /> Try again
          </button>

          <Link
            href={ROUTES.home}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#d6d3d1] bg-white px-[28px] py-[14px] text-[14px] font-extrabold text-[#10231A] transition-all hover:border-[#10231A] hover:shadow-sm sm:w-auto"
          >
            <Home className="h-4 w-4" /> Go to home
          </Link>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full px-[28px] py-[14px] text-[14px] font-extrabold text-[#57534e] transition-colors hover:text-[#10231A] sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" /> Go back
          </button>
        </div>
      </section>
    </main>
  );
}