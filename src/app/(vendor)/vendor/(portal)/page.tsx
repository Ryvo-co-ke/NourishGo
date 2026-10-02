import Link from "next/link";
import { ClipboardList, Leaf, ListChecks, Wallet } from "lucide-react";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { Card, PageHeader, StatCard, StatusPill, buttonClass } from "@/components/ui/primitives";
import { impactService } from "@/modules/impact";
import { listingQueries } from "@/modules/listing";
import { reservationService } from "@/modules/reservation";
import { vendorContext } from "@/modules/vendor/vendor-context";
import { ROUTES } from "@/shared/constants/endpoints";
import { formatMoney, formatNumber, formatTime } from "@/shared/utils";

export default async function VendorOverviewPage() {
  const { vendor } = await vendorContext();
  const [stats, listings, activeOrders] = await Promise.all([
    impactService.salesOverview(vendor.id),
    listingQueries.forVendor(vendor.id),
    reservationService.forVendor(vendor.id, ["confirmed"]),
  ]);
  const live = listings.filter((listing) => listing.isAvailableNow);

  return (
    <>
      <PageHeader
        eyebrow={vendor.businessName}
        title="Today at a glance"
        description="Publish surplus, then verify pickups as customers arrive."
        actions={<Link href={ROUTES.vendor.newListing} className={buttonClass("primary")}>+ New listing</Link>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Live listings" value={live.length} icon={<ListChecks className="h-4 w-4" />} />
        <StatCard label="Awaiting pickup" value={activeOrders.length} icon={<ClipboardList className="h-4 w-4" />} tone="accent" />
        <StatCard label="Total revenue" value={formatMoney(stats.revenueCents)} icon={<Wallet className="h-4 w-4" />} tone="ink" />
        <StatCard label="Food rescued" value={`${formatNumber(stats.impact.foodSavedKg, 1)} kg`} hint={`${formatNumber(stats.impact.itemsRescued)} items collected`} icon={<Leaf className="h-4 w-4" />} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <RevenueChart data={stats.revenueByDay} />
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold text-ink">Next pickups</p>
            <Link href={ROUTES.vendor.scan} className="text-xs font-bold text-brand-700 hover:underline">Verify a code →</Link>
          </div>
          <div className="mt-4 divide-y divide-stone-100">
            {activeOrders.slice(0, 6).map((order) => (
              <div key={order.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{order.consumerName} · {order.quantity}×</p>
                  <p className="truncate text-xs text-stone-500">{order.listingTitle} · by {formatTime(order.pickupEnd)}</p>
                </div>
                <StatusPill status={order.status} />
              </div>
            ))}
            {!activeOrders.length && <p className="py-6 text-center text-sm text-stone-400">No pickups waiting.</p>}
          </div>
        </Card>
      </div>
    </>
  );
}
