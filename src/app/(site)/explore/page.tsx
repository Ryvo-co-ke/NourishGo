import Link from "next/link";
import type { Metadata } from "next";
import { cache } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { SearchBar } from "@/components/home/search-bar";
import { FoodCard } from "@/components/food/food-card";
import { EmptyState, buttonClass } from "@/components/ui/primitives";
import { authService } from "@/modules/auth";
import { listingQueries, searchParamsSchema, type SearchParams } from "@/modules/listing";
import { DIETARY_TAGS, FOOD_CATEGORIES, FOOD_CATEGORY_META } from "@/shared/constants/food";
import { ROUTES } from "@/shared/constants/endpoints";
import { cn } from "@/shared/utils";
import { pageMetadata, SITE_URL } from "@/shared/seo/site";

export const dynamic = "force-dynamic";

const exploreListings = cache((
  q?: SearchParams["q"],
  category?: SearchParams["category"],
  maxPrice?: SearchParams["maxPrice"],
  dietary?: SearchParams["dietary"],
  sort?: SearchParams["sort"],
) => listingQueries.explore({ q, category, maxPrice, dietary, sort }));

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const params = searchParamsSchema.parse(await searchParams);
  const hasFilters = Boolean(params.q || params.category || params.maxPrice || params.dietary || params.sort);
  const listings = hasFilters ? [] : await exploreListings(params.q, params.category, params.maxPrice, params.dietary, params.sort);
  return pageMetadata({
    title: "Find Surplus Food Near You in Nairobi",
    description: "Discover discounted meals, bakery items, fresh produce and more near you. Reserve quality surplus food in seconds and collect it before it goes to waste.",
    path: ROUTES.explore,
    noIndex: hasFilters || listings.length === 0,
  });
}

const SORTS = [
  { value: "ending-soon", label: "Ending soon" },
  { value: "discount", label: "Biggest discount" },
  { value: "price-asc", label: "Lowest price" },
  { value: "newest", label: "Newest" },
] as const;

function hrefWith(current: SearchParams, patch: Partial<Record<keyof SearchParams, string | number | undefined>>) {
  const params = new URLSearchParams();
  const merged = { ...current, ...patch };
  for (const [key, value] of Object.entries(merged)) if (value !== undefined && value !== "") params.set(key, String(value));
  const query = params.toString();
  return query ? `${ROUTES.explore}?${query}` : ROUTES.explore;
}

const chip = (active: boolean) =>
  cn(
    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12.5px] font-bold transition",
    active ? "border-brand-600 bg-brand-600 text-white" : "border-stone-200 bg-white text-stone-600 hover:border-brand-400 hover:text-brand-700",
  );

export default async function ExplorePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = searchParamsSchema.parse(await searchParams);
  const user = await authService.currentUser();
  const [listings, favorites] = await Promise.all([
    exploreListings(params.q, params.category, params.maxPrice, params.dietary, params.sort),
    listingQueries.favoriteSet(user?.id),
  ]);
  const itemListSchema = listings.length
    ? {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Available surplus food in Nairobi",
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: listings.length,
          itemListElement: listings.map((listing, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${SITE_URL}${ROUTES.food(listing.slug)}`,
            name: listing.title,
          })),
        },
      }
    : null;

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
      {itemListSchema && <JsonLd data={itemListSchema} />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-accent-600">Explore</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">
            {params.category ? FOOD_CATEGORY_META[params.category].label : params.q ? `Results for “${params.q}”` : "Find surplus food near you."}
          </h1>
          <p className="mt-1 text-sm text-stone-500">{listings.length} rescue{listings.length === 1 ? "" : "s"} available right now</p>
        </div>
        <SearchBar className="max-w-xl !shadow-sm" defaultQuery={params.q} />
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <Link href={hrefWith(params, { category: undefined })} className={chip(!params.category)}>All</Link>
        {FOOD_CATEGORIES.map((category) => (
          <Link key={category} href={hrefWith(params, { category })} className={chip(params.category === category)}>
            {FOOD_CATEGORY_META[category].emoji} {FOOD_CATEGORY_META[category].label}
          </Link>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-bold text-stone-500">Sort:</span>
        {SORTS.map((sort) => (
          <Link key={sort.value} href={hrefWith(params, { sort: sort.value })} className={chip((params.sort ?? "ending-soon") === sort.value)}>
            {sort.label}
          </Link>
        ))}
        <span className="ml-2 font-bold text-stone-500">Diet:</span>
        {DIETARY_TAGS.map((tag) => (
          <Link key={tag} href={hrefWith(params, { dietary: params.dietary === tag ? undefined : tag })} className={chip(params.dietary === tag)}>
            {tag.replace("_", " ")}
          </Link>
        ))}
      </div>

      <div className="mt-8">
        {listings.length ? (
          <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {listings.map((listing) => (
              <FoodCard key={listing.id} listing={listing} isFavorite={favorites.has(listing.id)} className="w-full max-w-none sm:w-full" />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No rescues match those filters"
            description="Try another category or clear your filters — new surplus is listed throughout the day."
            plain
            action={<Link href={ROUTES.explore} className={buttonClass("ghost")}>Clear filters</Link>}
          />
        )}
      </div>
    </main>
  );
}
