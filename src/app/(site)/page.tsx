import Link from "next/link";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { Recycle, Leaf, QrCode, ShoppingBag, Store } from "lucide-react";
import { SearchBar } from "@/components/home/search-bar";
import { CategoryRow } from "@/components/home/category-row";
import { FoodCard } from "@/components/food/food-card";
import { Badge, EmptyState, buttonClass } from "@/components/ui/primitives";
import { authService } from "@/modules/auth";
import { listingQueries } from "@/modules/listing";
import { impactService } from "@/modules/impact";
import { BRAND } from "@/shared/constants/branding";
import { FOOD_CATEGORY_META, type FoodCategory } from "@/shared/constants/food";
import { ROUTES } from "@/shared/constants/endpoints";
import { formatMoney, formatNumber } from "@/shared/utils";
import { pageMetadata, SITE_URL } from "@/shared/seo/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Rescue surplus food across Kenya",
  description: BRAND.description,
  path: "/",
  imageAlt: "A spread of rescued Kenyan food available on NourishGo",
});

const QUICK_CATEGORIES: FoodCategory[] = ["prepared_meal", "baked_good", "raw_vegetable", "fresh_fruit", "dairy", "beverage"];

const STEPS = [
  { Icon: ShoppingBag, title: "Reserve", body: "Browse surplus from kitchens, bakeries and shops near you — then reserve at up to 70% off." },
  { Icon: QrCode, title: "Pay & collect", body: "Pay securely with Paystack (M-Pesa or card). Show your QR code during the pickup window." },
  { Icon: Leaf, title: "Make an impact", body: "Every rescue keeps good food out of landfill and cuts CO₂ — tracked on your profile." },
];

export default async function HomePage() {
  const user = await authService.currentUser();
  const [sections, favorites, impact] = await Promise.all([
    listingQueries.homepageSections(),
    listingQueries.favoriteSet(user?.id),
    impactService.platform(),
  ]);
  const hasListings = sections.some((section) => section.data.length > 0);
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to rescue surplus food with NourishGo",
    description: "Reserve discounted surplus food, pay securely and collect it from the vendor.",
    totalTime: "PT5M",
    step: STEPS.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title,
      text: step.body,
      url: `${SITE_URL}/#how-it-works`,
    })),
  };

  return (
    <main>
      <JsonLd data={howToSchema} />
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-cream to-white">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand-200/50 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -right-24 top-40 h-80 w-80 rounded-full bg-accent-100/70 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-4 pb-14 pt-14 text-center sm:pt-20">
          <Badge tone="white" className="mx-auto animate-pop !px-3.5 !py-1.5 !text-[12px]">
            <Recycle className="mr-1.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
            {impact.itemsRescued > 0 ? `${formatNumber(impact.itemsRescued)} meals rescued · ${formatNumber(impact.foodSavedKg)} kg saved from waste` : "Kenya's surplus food marketplace"}
          </Badge>
          <h1 className="mt-5 animate-fade-up text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Good food deserves a
            <span className="relative mx-3 inline-block text-brand-700">
              second
              <svg viewBox="0 0 220 14" className="absolute -bottom-3 left-0 w-full" aria-hidden>
                <path d="M4 10 C 60 2, 150 2, 216 8" stroke="var(--accent-500)" strokeWidth="7" fill="none" strokeLinecap="round" />
              </svg>
            </span>
            chance.
          </h1>
          <p className="mx-auto mt-5 max-w-xl animate-fade-up text-[15px] leading-relaxed text-stone-500 sm:text-base" style={{ animationDelay: "80ms" }}>
            Rescue delicious surplus meals, bread and fresh produce from Nairobi&apos;s best kitchens and shops — at a fraction of the price.
          </p>
          <SearchBar className="mx-auto mt-9 animate-fade-up" style={{ animationDelay: "160ms" }} />
          <div className="mt-7 flex animate-fade-up flex-wrap justify-center gap-2 px-1" style={{ animationDelay: "240ms" }}>
            {QUICK_CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`${ROUTES.explore}?category=${category}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-2 text-[12.5px] font-bold text-stone-600 shadow-sm transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
              >
                <span>{FOOD_CATEGORY_META[category].emoji}</span>
                {FOOD_CATEGORY_META[category].label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {hasListings ? (
          sections
            .filter((section) => section.data.length > 0)
            .map((section) => (
              <CategoryRow key={section.title} title={section.title} href={section.href}>
                {section.data.map((listing) => (
                  <FoodCard key={listing.id} listing={listing} isFavorite={favorites.has(listing.id)} className="w-full max-w-[300px] sm:w-full" />
                ))}
              </CategoryRow>
            ))
        ) : (
          <EmptyState
            title="Fresh rescues are on the way"
            description="Vendors publish surplus throughout the day. Check back soon — or list your own surplus food."
            action={<Link href={ROUTES.becomeVendor} className={buttonClass("primary")}>Become a vendor</Link>}
          />
        )}

        <section id="how-it-works" className="scroll-mt-24 border-t border-stone-200 pt-10">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-stone-400">How it works</p>
          <div className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-3">
            {STEPS.map(({ Icon, title, body }, index) => (
              <div key={title} className="sm:border-l sm:border-stone-200 sm:pl-6 sm:first:border-l-0 sm:first:pl-0">
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-brand-600" />
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-stone-400">Step {index + 1}</span>
                </div>
                <h3 className="mt-2.5 text-[17px] font-extrabold tracking-tight text-ink">{title}</h3>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-stone-500">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-stone-200 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-accent-600">For restaurants, bakeries &amp; shops</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Turn tonight&apos;s surplus into revenue.</h2>
              <p className="mt-2 text-[15px] leading-7 text-stone-500">
                List in under a minute, get paid through Paystack, and hand over with a pickup code.
              </p>
            </div>
            <Link href={ROUTES.becomeVendor} className={buttonClass("primary")}>
              <Store className="h-4 w-4" /> Become a vendor
            </Link>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-4">
            {[
              ["Meals rescued", formatNumber(impact.itemsRescued)],
              ["CO₂ avoided", `${formatNumber(impact.co2AvoidedKg)} kg`],
              ["Saved by buyers", formatMoney(impact.moneySavedCents)],
              ["Paid to vendors", formatMoney(impact.revenueCents)],
            ].map(([label, value]) => (
              <div key={label} className="border-l border-stone-200 pl-4 first:border-l-0 first:pl-0 sm:border-l sm:first:border-l-0">
                <dt className="text-xs font-semibold text-stone-500">{label}</dt>
                <dd className="mt-1 text-[22px] font-extrabold tracking-tight text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs text-stone-400">
            Counted from collected orders. <Link href={ROUTES.impact} className="font-bold text-stone-500 underline-offset-2 hover:text-brand-700 hover:underline">See how we measure impact</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
