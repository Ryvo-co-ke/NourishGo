import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, CalendarClock, MapPin, Store } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { CardCarousel } from "@/components/food/card-carousel";
import { FavoriteButton } from "@/components/food/favorite-button";
import { FoodCard } from "@/components/food/food-card";
import { ReportListingButton } from "@/components/food/report-listing-button";
import { ReservePanel } from "@/components/food/reserve-panel";
import { Badge, RatingPill, buttonClass } from "@/components/ui/primitives";
import { authService } from "@/modules/auth";
import { listingQueries } from "@/modules/listing";
import { BUSINESS_TYPE_LABEL, FOOD_CATEGORY_META } from "@/shared/constants/food";
import { ROUTES } from "@/shared/constants/endpoints";
import { formatDateTime, formatTime, timeLeftLabel } from "@/shared/utils";
import { absoluteUrl, pageMetadata, SITE_URL } from "@/shared/seo/site";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const detail = await listingQueries.detail(slug);
  if (!detail || detail.status === "removed") return { title: "Listing not found", robots: { index: false } };
  return pageMetadata({
    title: `${detail.title} · ${detail.vendor.businessName}`,
    description: detail.description || `Rescue ${detail.title} from ${detail.vendor.businessName} in ${detail.vendor.neighborhood}.`,
    path: ROUTES.food(detail.slug),
    image: detail.images[0]?.url,
    imageAlt: detail.images[0]?.altText || detail.title,
  });
}

export default async function FoodDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const detail = await listingQueries.detail(slug);
  if (!detail || detail.status === "removed") notFound();

  const user = await authService.currentUser();
  const [similar, favorites] = await Promise.all([
    listingQueries.similar(detail.id, detail.category, detail.vendor.id),
    listingQueries.favoriteSet(user?.id),
  ]);
  const category = FOOD_CATEGORY_META[detail.category];
  const canonical = `${SITE_URL}${ROUTES.food(detail.slug)}`;
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonical}#product`,
    name: detail.title,
    description: detail.description,
    image: detail.images.map((image) => absoluteUrl(image.url)),
    category: category.label,
    sku: detail.id,
    brand: { "@type": "Brand", name: detail.vendor.businessName },
    offers: {
      "@type": "Offer",
      url: canonical,
      priceCurrency: "KES",
      price: (detail.rescuePriceCents / 100).toFixed(2),
      availability: detail.isReservable ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      validThrough: detail.pickupEnd,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${canonical}#vendor` },
    },
  };
  const vendorSchema = {
    "@context": "https://schema.org",
    "@type": "FoodEstablishment",
    "@id": `${canonical}#vendor`,
    name: detail.vendor.businessName,
    description: detail.vendor.description,
    telephone: detail.vendor.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: detail.vendor.address,
      addressLocality: detail.vendor.neighborhood,
      addressRegion: detail.vendor.city,
      addressCountry: "KE",
    },
    ...(detail.vendor.rating > 0 && detail.vendor.ratingCount > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: detail.vendor.rating, reviewCount: detail.vendor.ratingCount } }
      : {}),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Explore food", item: `${SITE_URL}${ROUTES.explore}` },
      { "@type": "ListItem", position: 3, name: detail.title, item: canonical },
    ],
  };

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <JsonLd data={[productSchema, vendorSchema, breadcrumbSchema]} />
      <Link href={ROUTES.explore} className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-500 hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" /> Back to explore
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-accent-600">{category.emoji} {category.label}</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{detail.title}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-stone-500">
            <MapPin className="h-4 w-4 text-brand-600" /> {detail.vendor.businessName} · {detail.vendor.neighborhood}, {detail.vendor.city}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="brand" className="!px-3 !py-1.5 !text-xs">Save {detail.discountPct}%</Badge>
          <Badge tone="amber" className="!px-3 !py-1.5 !text-xs">{timeLeftLabel(detail.pickupEnd)}</Badge>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div className="space-y-6 lg:col-start-1 lg:row-start-1">
          <div className="rounded-2xl border border-stone-100 bg-white p-4 shadow-md shadow-stone-100/80">
            <div className="grid gap-5 md:grid-cols-[320px_minmax(0,1fr)]">
              <div className="relative aspect-[4/3] min-h-[220px] overflow-hidden rounded-xl bg-sand md:aspect-auto md:h-full">
                <CardCarousel images={detail.images.map((i) => i.url)} title={detail.title} sizes="(max-width: 768px) 100vw, 320px" />
              </div>
              <div className="relative py-1 pr-2">
                <FavoriteButton listingId={detail.id} initialActive={favorites.has(detail.id)} className="absolute right-0 top-0" />
                <h2 className="pr-12 text-lg font-bold text-stone-800">What&apos;s inside</h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{detail.description || "A surprise selection of today's surplus."}</p>
                <div className="mt-4 space-y-2 text-sm text-stone-600">
                  <p className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-brand-600" /> Pickup {formatDateTime(detail.pickupStart)} – {formatTime(detail.pickupEnd)}</p>
                  <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-600" /> {detail.vendor.address}, {detail.vendor.neighborhood}</p>
                </div>
                {(detail.dietaryTags.length > 0 || detail.allergens.length > 0) && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {detail.dietaryTags.map((tag) => <Badge key={tag} tone="green">{tag.replace("_", " ")}</Badge>)}
                    {detail.allergens.map((a) => <Badge key={a} tone="red">Contains {a}</Badge>)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-24 lg:self-start">
          <ReservePanel
            listingId={detail.id}
            rescuePriceCents={detail.rescuePriceCents}
            originalPriceCents={detail.originalPriceCents}
            available={detail.quantityAvailable}
            reservable={detail.isReservable}
            signedIn={Boolean(user)}
          />
          <div className="flex max-w-xl items-start gap-3 border-t border-stone-200 pt-5">
            <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
            <p className="text-[13px] leading-relaxed text-stone-500">Surplus food is safe and prepared under our vendor food-safety standards. Please consume prepared meals the same day and check allergens before collecting.</p>
          </div>
          <div className="rounded-3xl border border-stone-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-700"><Store className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-extrabold text-ink">{detail.vendor.businessName}</p>
                  {detail.vendor.isVerified && <span role="img" aria-label="Verified vendor" title="Verified vendor"><BadgeCheck aria-hidden className="h-4 w-4 shrink-0 fill-brand-50 text-brand-700" /></span>}
                </div>
                <p className="text-xs text-stone-500">{BUSINESS_TYPE_LABEL[detail.vendor.businessType]} · {detail.vendor.neighborhood}</p>
              </div>
              <RatingPill rating={detail.vendor.rating} count={detail.vendor.ratingCount} />
            </div>
            {detail.vendor.description && <p className="mt-3 text-sm leading-relaxed text-stone-500">{detail.vendor.description}</p>}
            <Link href={`${ROUTES.explore}?q=${encodeURIComponent(detail.vendor.businessName)}`} className={`${buttonClass("outline", "sm")} mt-4 w-full`}>
              More from this vendor
            </Link>
          </div>
          {user && (
            <div className="text-center">
              <ReportListingButton listingId={detail.id} listingTitle={detail.title} />
            </div>
          )}
        </aside>

        <section className="border-t border-stone-100 pt-6 lg:col-start-1 lg:row-start-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400">Discover more</p>
          <h2 className="mt-1 text-lg font-extrabold tracking-tight text-stone-900">More rescues like this</h2>
          {similar.length ? (
            <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {similar.map((listing) => (
                <FoodCard key={listing.id} listing={listing} isFavorite={favorites.has(listing.id)} className="w-full max-w-none sm:w-full" />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-6 text-center text-xs text-stone-500">No similar rescues right now.</p>
          )}
        </section>
      </div>
    </main>
  );
}
