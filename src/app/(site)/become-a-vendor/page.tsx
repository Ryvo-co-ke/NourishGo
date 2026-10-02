import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { BusinessForm } from "@/components/vendor/business-form";
import { buttonClass } from "@/components/ui/primitives";
import { authService } from "@/modules/auth";
import { mediaService } from "@/modules/media";
import { vendorService } from "@/modules/vendor";
import { ROUTES } from "@/shared/constants/endpoints";
import { pageMetadata } from "@/shared/seo/site";
import { ASSETS } from "@/shared/constants/assets";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMetadata({
  title: "Sell surplus food on NourishGo",
  description: "Turn end-of-day surplus into revenue. Join NourishGo as a verified restaurant, bakery, hotel, supermarket, farmer or food processor.",
  path: ROUTES.becomeVendor,
  image: ASSETS.logo,
  imageAlt: "NourishGo logo",
});

const PARTNER_BENEFITS = [
  "Recover value from food that would go unsold.",
  "Choose your rescue price and pickup time.",
  "Get reviewed before your store goes live.",
];

export default async function BecomeVendorPage() {
  const user = await authService.currentUser();
  const existing = user ? await vendorService.getForUser(user.id) : null;

  return (
    <main className="grid min-h-[calc(100vh-68px)] bg-cream lg:grid-cols-[1.15fr_0.85fr]">
      <section className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-xl">
          {!existing && user?.role !== "admin" && (
            <header className="mb-7">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-700">Vendor application</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Sell your surplus with NourishGo.</h1>
              <p className="mt-3 max-w-lg text-sm leading-6 text-stone-600">
                Reach nearby customers and earn from food that might otherwise go to waste. Apply in a few simple steps.
              </p>
            </header>
          )}

          {existing ? (
            <div className="py-10">
              <h1 className="text-2xl font-semibold tracking-tight text-ink">You already have a store</h1>
              <p className="mt-2 text-sm text-stone-600">Application status: {existing.status}</p>
              <Link href={ROUTES.vendor.dashboard} className={`${buttonClass("primary")} mt-5`}>View application progress</Link>
            </div>
          ) : user?.role === "admin" ? (
            <p className="py-10 text-sm text-stone-600">Admin accounts cannot apply as vendors.</p>
          ) : (
            <section>
              <h2 className="mb-5 text-lg font-semibold text-ink">Apply to sell</h2>
              <BusinessForm
                mode="apply"
                needsAccount={!user}
                account={user ? { name: user.name, email: user.email } : undefined}
                uploadsEnabled={mediaService.isEnabled()}
              />
            </section>
          )}
        </div>
      </section>

      <aside className="relative hidden flex-col justify-center overflow-hidden bg-cream px-12 py-16 lg:flex xl:px-16">
        <div className="relative z-10 mx-auto w-full max-w-sm">
          <ShieldCheck className="h-10 w-10 text-brand-600" aria-hidden="true" />
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-ink">Good food. More value. Less waste.</h2>
          <p className="mt-4 text-sm leading-6 text-stone-600">
            Put your end-of-day surplus in front of people nearby who are ready to collect.
          </p>
          <ul className="mt-8 space-y-5">
            {PARTNER_BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3 text-sm font-semibold leading-6 text-stone-700">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="absolute -right-16 top-16 h-56 w-56 rounded-full border border-brand-500/15" aria-hidden="true" />
        <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full border border-stone-300/60" aria-hidden="true" />
      </aside>
    </main>
  );
}
