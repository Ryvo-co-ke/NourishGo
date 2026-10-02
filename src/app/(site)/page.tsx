import Link from "next/link";
import type { Metadata } from "next";
import { Recycle } from "lucide-react";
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
import { formatNumber } from "@/shared/utils";
import { pageMetadata } from "@/shared/seo/site";
import { logger } from "@/shared/logger";
import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Rescue surplus food across Kenya",
  description: BRAND.description,
  path: "/",
  imageAlt: "A spread of rescued Kenyan food available on NourishGo",
});

const QUICK_CATEGORIES: FoodCategory[] = ["prepared_meal", "baked_good", "raw_vegetable", "fresh_fruit", "dairy", "beverage"];

export default async function HomePage() {
  let user = null as Awaited<ReturnType<typeof authService.currentUser>>;
  let sections: Awaited<ReturnType<typeof listingQueries.homepageSections>> = [];
  let impact: Awaited<ReturnType<typeof impactService.platform>> = {
    itemsRescued: 0,
    foodSavedKg: 0,
    co2AvoidedKg: 0,
    moneySavedCents: 0,
    orders: 0,
    revenueCents: 0,
  };

  let databaseAvailable = false;
  try {
    await db.execute(sql`select 1`);
    databaseAvailable = true;
  } catch (error) {
    logger.error("Homepage database unavailable; rendering without database data", {
      error: error instanceof Error ? error.message : String(error),
    });
  }

  if (databaseAvailable) {
    const [userResult, sectionsResult, impactResult] = await Promise.allSettled([
      authService.currentUser(),
      listingQueries.homepageSections(),
      impactService.platform(),
    ]);
    user = userResult.status === "fulfilled" ? userResult.value : null;
    sections = sectionsResult.status === "fulfilled" ? sectionsResult.value : [];
    impact = impactResult.status === "fulfilled" ? impactResult.value : impact;
    for (const [task, result] of [
      ["homepage-authentication", userResult],
      ["homepage-listings", sectionsResult],
      ["homepage-impact", impactResult],
    ] as const) {
      if (result.status === "rejected") {
        logger.error("Homepage data unavailable; rendering a resilient fallback", {
          task,
          error: result.reason instanceof Error ? result.reason.message : String(result.reason),
        });
      }
    }
  }
  const favoriteResult = user ? await Promise.allSettled([listingQueries.favoriteSet(user.id)]) : null;
  if (favoriteResult?.[0].status === "rejected") {
    logger.error("Homepage favorites unavailable; rendering without favorite selections", {
      error: favoriteResult[0].reason instanceof Error ? favoriteResult[0].reason.message : String(favoriteResult[0].reason),
    });
  }
  const favorites = favoriteResult?.[0].status === "fulfilled" ? favoriteResult[0].value : new Set<string>();
  const hasListings = sections.some((section) => section.data.length > 0);
  return (
    <main>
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
            plain
            showIcon={false}
            title={databaseAvailable ? "Fresh rescues are on the way" : "We’re briefly offline"}
            description={
              databaseAvailable
                ? "Vendors publish surplus throughout the day. Check back soon — or list your own surplus food."
                : "We’re having trouble connecting to NourishGo right now. Please try again in a little while."
            }
            action={databaseAvailable ? <Link href={ROUTES.becomeVendor} className={buttonClass("primary")}>Become a vendor</Link> : undefined}
          />
        )}
      </div>
    </main>
  );
}
