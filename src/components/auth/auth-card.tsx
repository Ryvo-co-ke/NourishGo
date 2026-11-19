import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeCheck, Leaf, Recycle, ShieldCheck, ShoppingBasket, Sprout, Store } from "lucide-react";
import { Logo } from "@/components/ui/primitives";
import { PlatformCredit } from "@/components/layout/platform-credit";
import { BRAND } from "@/shared/constants/branding";
import { ROUTES } from "@/shared/constants/endpoints";

export type AuthAudience = "consumer" | "vendor" | "admin";

const SCENES: Record<AuthAudience, { eyebrow: string; headline: string; description: string }> = {
  consumer: {
    eyebrow: "NourishGo Community",
    headline: "Good food deserves to be eaten.",
    description: "Discover surplus meals and groceries from the businesses around you.",
  },
  vendor: {
    eyebrow: "NourishGo Partners",
    headline: "Turn surplus into one more good meal.",
    description: "Manage your store, publish surplus, and make every pickup count.",
  },
  admin: {
    eyebrow: "NourishGo Operations",
    headline: "A safer food-rescue network starts here.",
    description: "Review vendors, support customers, and keep the marketplace running smoothly.",
  },
};

export function AuthCard({
  audience = "consumer",
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  audience?: AuthAudience;
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const scene = SCENES[audience];
  return (
    <main className="grid min-h-screen bg-cream lg:grid-cols-2 xl:grid-cols-[1fr_1.2fr]">
      <section className="flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16">
        <header>
          <Link href={ROUTES.home} aria-label={`${BRAND.name} home`}><Logo /></Link>
        </header>

        <div className="mx-auto w-full max-w-sm py-12">
          <header className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-700">{eyebrow}</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
            <p className="text-sm leading-6 text-stone-500">{subtitle}</p>
          </header>

          <div className="mt-8">{children}</div>
          {audience === "vendor" && (
            <p className="pt-4 text-center text-[11.5px] leading-5 text-stone-400">
              Need vendor access? <Link href={ROUTES.becomeVendor} className="font-semibold text-brand-700 hover:underline">Apply to become a vendor</Link>.
            </p>
          )}
          {footer && <div className="mt-5 border-t border-stone-200 pt-4 text-xs leading-relaxed text-stone-500">{footer}</div>}
        </div>

        <footer className="text-xs text-stone-400">
          <PlatformCredit linkClassName="font-semibold text-stone-500 hover:text-brand-700" />
        </footer>
      </section>

      <aside className="relative hidden flex-col justify-between overflow-hidden bg-cream p-12 xl:p-16 lg:flex">
        {audience === "vendor" || audience === "admin" ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-brand-700/20">
            <div className="absolute right-16 top-16 grid h-28 w-28 place-items-center rounded-[32px] border border-brand-700/10 bg-white/30">
              {audience === "admin" ? <BadgeCheck className="h-16 w-16 stroke-[1.1]" /> : <Store className="h-16 w-16 stroke-[1.1]" />}
            </div>
            <div className="absolute left-16 top-[30%] grid h-20 w-20 place-items-center rounded-full border border-brand-700/10">
              {audience === "admin" ? <ShieldCheck className="h-11 w-11 stroke-[1.1]" /> : <Sprout className="h-11 w-11 stroke-[1.1]" />}
            </div>
            <div className="absolute right-[30%] top-[42%] grid h-16 w-16 place-items-center rounded-2xl border border-brand-700/10 bg-white/30 text-accent-700/30">
              {audience === "admin" ? <Store className="h-9 w-9 stroke-[1.1]" /> : <ShoppingBasket className="h-9 w-9 stroke-[1.1]" />}
            </div>
            <div className="absolute bottom-20 right-20 grid h-24 w-24 place-items-center rounded-full border border-brand-700/10">
              <Recycle className="h-14 w-14 stroke-[1.1]" />
            </div>
            <Leaf className="absolute bottom-[30%] left-[38%] h-12 w-12 rotate-[-25deg] stroke-[1.1] text-brand-700/15" />
          </div>
        ) : (
          <>
            <svg className="absolute -right-6 top-6 h-56 w-56 text-stone-300/40" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 100V50l40-30 40 30v50H20Z" />
              <path d="M40 100V75h20v25M75 55h10v10H75z" />
              <circle cx="60" cy="20" r="3" fill="currentColor" className="text-accent-500" stroke="none" />
            </svg>
            <svg className="absolute right-12 top-1/4 h-24 w-24 text-brand-500/15" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
              <circle cx="50" cy="50" r="40" strokeDasharray="4 4" />
              <circle cx="50" cy="50" r="25" />
              <circle cx="50" cy="50" r="10" />
              <path d="M50 0v100M0 50h100" opacity=".5" />
            </svg>
            <svg className="absolute left-8 top-1/3 h-16 w-32 text-stone-300/30" viewBox="0 0 100 50" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M0 45c20 0 12-28 34-28s12 28 34 28 12-28 32-28" />
              <circle cx="100" cy="17" r="2.5" fill="currentColor" />
            </svg>
            <svg className="absolute -bottom-4 right-4 h-36 w-36 text-brand-500/10" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth=".75" aria-hidden="true">
              <path d="M0 20h100M0 40h100M0 60h100M20 0v100M40 0v100M60 0v100M80 0v100" />
            </svg>
          </>
        )}

        <header className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">{scene.eyebrow}</p>
        </header>
        <footer className="relative z-10 max-w-md space-y-6">
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-ink xl:text-4xl">{scene.headline}</h2>
          <div className="h-px w-12 bg-brand-500" />
          <p className="text-sm leading-relaxed text-stone-500">{scene.description}</p>
        </footer>
      </aside>
    </main>
  );
}
