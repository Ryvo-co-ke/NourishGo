import type { Metadata } from "next";
import Link from "next/link";
import { Home, Search, UtensilsCrossed, ArrowRight } from "lucide-react";

import { Logo } from "@/components/ui/primitives";
import { FOOD_CATEGORIES, FOOD_CATEGORY_META } from "@/shared/constants/food";
import { ROUTES } from "@/shared/constants/endpoints";

export const metadata: Metadata = {
  title: "Page not found — 404",
  description: "The page you're looking for doesn't exist.",
  robots: { index: false },
};

const SUGGESTIONS = FOOD_CATEGORIES.slice(0, 4);

export default function NotFound() {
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
          404 · nothing on this plate
        </p>

        <h1 className="mt-4 text-[3rem] font-extrabold leading-[1.1] tracking-[-0.025em] text-[#10231A] sm:text-[3.75rem] lg:text-[4.5rem]">
          This one got
          <span className="relative mx-3 inline-block">
            eaten
            <svg viewBox="0 0 160 14" className="absolute -bottom-1 left-0 w-full" aria-hidden>
              <path d="M4 10 C 50 2, 110 2, 156 8" stroke="#F28C28" strokeWidth="7" fill="none" strokeLinecap="round" />
            </svg>
          </span>
          .
        </h1>

        <p className="mx-auto mt-6 max-w-[576px] text-[16px] leading-[1.625] text-[#737373] sm:text-[18px]">
          The page you&apos;re looking for has moved, expired, or never existed. Surplus listings come and go quickly — but there&apos;s always something good waiting.
        </p>

        <div className="mt-10 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row">
          <Link
            href={ROUTES.home}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#0B5E2E] bg-[#0B5E2E] px-[28px] py-[14px] text-[14px] font-extrabold text-white transition-all hover:border-[#0A4D27] hover:bg-[#0A4D27] hover:shadow-sm sm:w-auto"
          >
            <Home className="h-4 w-4" /> Back to home
          </Link>
          <Link
            href={ROUTES.explore}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#d6d3d1] bg-white px-[28px] py-[14px] text-[14px] font-extrabold text-[#10231A] transition-all hover:border-[#10231A] hover:shadow-sm sm:w-auto"
          >
            <Search className="h-4 w-4" /> Explore food
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SUGGESTIONS.map((category) => (
            <Link
              key={category}
              href={`${ROUTES.explore}?category=${category}`}
              className="group flex items-center justify-center gap-2 rounded-full border border-[#e7e5e4] bg-white px-[16px] py-[10px] text-[14px] font-bold text-[#57534e] transition-all hover:border-[#4ade80] hover:text-[#10231A] hover:shadow-sm"
            >
              <UtensilsCrossed className="h-4 w-4 text-[#22c55e] transition-transform group-hover:scale-110" />
              {FOOD_CATEGORY_META[category].label}
            </Link>
          ))}
        </div>

        <Link
          href={ROUTES.becomeVendor}
          className="group mt-10 inline-flex items-center gap-1.5 text-[14px] font-bold text-[#a8a29e] transition-colors hover:text-[#10231A]"
        >
          or list your own surplus food
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </section>
    </main>
  );
}