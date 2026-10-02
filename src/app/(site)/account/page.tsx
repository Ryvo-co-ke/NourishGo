import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Leaf, PiggyBank, ShoppingBag, Wind } from "lucide-react";
import { PickupQr } from "@/components/food/pickup-qr";
import { ActionButton } from "@/components/shared/action-button";
import { EmptyState, PageHeader, StatCard, StatusPill, buttonClass } from "@/components/ui/primitives";
import { authService } from "@/modules/auth";
import { impactService } from "@/modules/impact";
import { reservationService } from "@/modules/reservation";
import { ASSETS } from "@/shared/constants/assets";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { formatDateTime, formatMoney, formatNumber, formatTime } from "@/shared/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My reservations" };

export default async function AccountPage() {
  const user = await authService.currentUser();
  if (!user) redirect(`${ROUTES.login}?next=${ROUTES.account}`);
  const [reservations, impact] = await Promise.all([reservationService.mine(user.id), impactService.forConsumer(user.id)]);
  const upcoming = reservations.filter((r) => r.status === "confirmed" || r.status === "pending_payment");
  const past = reservations.filter((r) => !upcoming.includes(r));

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow={`Hi ${user.name.split(" ")[0]} 👋`} title="My reservations" description="Show the QR code or pickup code at the counter during the pickup window." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Meals rescued" value={formatNumber(impact.itemsRescued)} icon={<ShoppingBag className="h-4 w-4" />} />
        <StatCard label="Money saved" value={formatMoney(impact.moneySavedCents)} icon={<PiggyBank className="h-4 w-4" />} tone="accent" />
        <StatCard label="Food saved" value={`${formatNumber(impact.foodSavedKg, 1)} kg`} icon={<Leaf className="h-4 w-4" />} />
        <StatCard label="CO₂ avoided" value={`${formatNumber(impact.co2AvoidedKg, 1)} kg`} icon={<Wind className="h-4 w-4" />} tone="ink" />
      </div>

      <h2 className="mt-12 text-xl font-extrabold text-ink">Upcoming pickups</h2>
      <div className="mt-4 space-y-4">
        {upcoming.length ? (
          upcoming.map((r) => (
            <div key={r.id} className="grid gap-5 rounded-3xl border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-[140px_1fr_auto] sm:items-center">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand">
                <Image src={r.image ?? ASSETS.listingFallback} alt={r.listingTitle} fill sizes="140px" className="object-cover" />
              </div>
              <div>
                <StatusPill status={r.status} />
                <Link href={ROUTES.food(r.listingSlug)} className="mt-2 block text-lg font-extrabold text-ink hover:text-brand-700">{r.listingTitle}</Link>
                <p className="text-sm text-stone-500">{r.vendorName} · {r.vendorAddress}, {r.vendorNeighborhood}</p>
                <p className="mt-1 text-sm font-semibold text-stone-600">Pickup {formatDateTime(r.pickupStart)} – {formatTime(r.pickupEnd)}</p>
                <p className="mt-1 text-sm text-stone-500">{r.quantity} × {formatMoney(r.unitPriceCents)} = <span className="font-extrabold text-brand-700">{formatMoney(r.totalCents)}</span></p>
                {r.status === "pending_payment" && (
                  <div className="mt-3">
                    <ActionButton endpoint={API.reservations.cancel(r.id)} confirm="Cancel this reservation?" variant="outline">Cancel reservation</ActionButton>
                  </div>
                )}
              </div>
              {r.status === "confirmed" ? <PickupQr code={r.pickupCode} /> : <p className="text-sm font-semibold text-accent-700">Awaiting payment</p>}
            </div>
          ))
        ) : (
          <EmptyState title="No upcoming pickups" description="Find something delicious ending soon near you." action={<Link href={ROUTES.explore} className={buttonClass("primary")}>Explore food</Link>} />
        )}
      </div>

      {past.length > 0 && (
        <>
          <h2 className="mt-12 text-xl font-extrabold text-ink">History</h2>
          <div className="mt-4 divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white">
            {past.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="font-bold text-ink">{r.listingTitle}</p>
                  <p className="text-xs text-stone-500">{r.vendorName} · {formatDateTime(r.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold">{formatMoney(r.totalCents)}</span>
                  <StatusPill status={r.status} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
