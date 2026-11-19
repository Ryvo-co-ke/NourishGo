import type { Metadata } from "next";
import { Leaf } from "lucide-react";
import { impactService } from "@/modules/impact";
import { vendorService } from "@/modules/vendor";
import { AVERAGE_ITEM_WEIGHT_KG, CO2_PER_KG_FOOD } from "@/shared/constants/food";
import { ROUTES } from "@/shared/constants/endpoints";
import { formatMoney, formatNumber } from "@/shared/utils";
import { pageMetadata } from "@/shared/seo/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMetadata({
  title: "Food Rescue Impact in Kenya",
  description: "See what NourishGo is helping save: food rescued, money saved and waste prevented. Our impact figures are based on collected orders, not listings that were never picked up.",
  path: ROUTES.impact,
});

export default async function ImpactPage() {
  const [impact, vendors] = await Promise.all([impactService.platform(), vendorService.list("approved")]);

  return (
    <main className="mx-auto max-w-[1400px] space-y-20 px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-start lg:gap-16">
        <div>
          <p className="text-sm font-semibold text-brand-700">Our impact</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">Good food should reach a table.</h1>
        </div>
        <div className="max-w-3xl text-base leading-7 text-stone-700 sm:text-lg sm:leading-8">
          <p className="font-semibold text-ink">
            Every rescued meal is good food eaten, money kept in someone&apos;s pocket and waste that didn&apos;t need to happen.
          </p>
          <p className="mt-4">
            NourishGo connects kitchens, bakeries, shops and farms with people ready to collect their surplus. These figures show what that community has achieved so far.
          </p>
          <p className="mt-4 text-sm leading-6 text-stone-500">
            We count meals and savings from collected orders—not listings or reservations that were never picked up.
          </p>
        </div>
      </section>

      <section aria-label="NourishGo impact so far" className="border-y border-stone-200 py-8">
        <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["Meals rescued", formatNumber(impact.itemsRescued)],
            ["Food saved", `${formatNumber(impact.foodSavedKg)} kg`],
            ["CO₂e avoided", `${formatNumber(impact.co2AvoidedKg)} kg`],
            ["Saved by customers", formatMoney(impact.moneySavedCents)],
            ["Approved partners", formatNumber(vendors.length)],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-2xl font-semibold tracking-tight text-brand-700 sm:text-3xl">{value}</p>
              <p className="mt-1 text-sm text-stone-500">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-7 flex max-w-4xl items-start gap-3 border-t border-stone-200 pt-4">
          <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
          <p className="text-[13px] leading-relaxed text-stone-500">
            Figures are based on collected orders. Food and emissions estimates use {AVERAGE_ITEM_WEIGHT_KG} kg average weight per rescued item and {CO2_PER_KG_FOOD} kg CO₂e avoided per kg of food not wasted (FAO estimate).
          </p>
        </div>
      </section>

      <section className="grid gap-10 border-t border-stone-200 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-16">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">The impact is shared</h2>
          <p className="mt-4 text-sm leading-7 text-stone-600">
            Surplus food has value. When it is listed in time and collected before it goes to waste, everyone benefits.
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-ink">For customers</p>
            <p className="mt-2 text-sm leading-6 text-stone-600">Good food at lower prices, collected from places already serving your community.</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">For food businesses</p>
            <p className="mt-2 text-sm leading-6 text-stone-600">A practical way to recover value from food that might otherwise go unsold.</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">For our environment</p>
            <p className="mt-2 text-sm leading-6 text-stone-600">Less edible food discarded, and fewer emissions associated with wasted food.</p>
          </div>
        </div>
      </section>

    </main>
  );
}
