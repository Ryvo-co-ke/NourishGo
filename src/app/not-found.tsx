import Link from "next/link";
import type { Metadata } from "next";
import { Home, Search, UtensilsCrossed } from "lucide-react";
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
    <main className="relative min-h-screen overflow-hidden bg-cream px-4 py-20">
      <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-brand-200/60 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-24 top-40 h-72 w-72 rounded-full bg-accent-100/70 blur-3xl" aria-hidden />

      <div className="relative mx-auto flex max-w-6xl flex-col items-center text-center">
        <Link href={ROUTES.home} className="inline-block" aria-label="Home"><Logo /></Link>

        <p className="mt-10 text-[12px] font-extrabold uppercase tracking-[0.3em] text-brand-700">404 · nothing on this plate</p>
        <h1 className="mt-4 text-6xl font-extrabold tracking-tight text-ink sm:text-7xl">
          This one got
          <span className="relative mx-3 inline-block">
            eaten
            <svg viewBox="0 0 160 14" className="absolute -bottom-1 left-0 w-full" aria-hidden>
              <path d="M4 10 C 50 2, 110 2, 156 8" stroke="var(--accent-500)" strokeWidth="7" fill="none" strokeLinecap="round" />
            </svg>
          </span>
          .
        </h1>
        <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-stone-500">
          The page you&apos;re looking for has moved, expired, or never existed. Surplus listings come and go quickly — but there&apos;s always something good waiting.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={ROUTES.home} className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-[14px] font-extrabold text-white transition hover:bg-brand-700">
            <Home className="h-4 w-4" /> Back to home
          </Link>
          <Link href={ROUTES.explore} className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3 text-[14px] font-extrabold text-ink transition hover:border-ink">
            <Search className="h-4 w-4" /> Explore food
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SUGGESTIONS.map((category) => (
            <Link
              key={category}
              href={`${ROUTES.explore}?category=${category}`}
              className="group flex items-center justify-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-2 text-[12.5px] font-bold text-stone-600 transition hover:border-brand-400 hover:text-ink"
            >
              <UtensilsCrossed className="h-3.5 w-3.5 text-brand-500" />
              {FOOD_CATEGORY_META[category].label}
            </Link>
          ))}
        </div>

        <Link href={ROUTES.becomeVendor} className="mt-10 inline-block text-[12.5px] font-bold text-stone-400 underline-offset-2 hover:text-ink hover:underline">
          or list your own surplus food →
        </Link>
      </div>
    </main>
  );
}
