import Link from "next/link";
import { CalendarRange, Leaf, ListChecks, Store, Users, Wallet } from "lucide-react";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { Card, PageHeader, StatCard, StatusPill } from "@/components/ui/primitives";
import { adminService } from "@/modules/admin";
import { guardPage } from "@/modules/auth";
import { ADMIN_ROLE_LABEL, PERMISSIONS } from "@/shared/constants/permissions";
import { ROUTES } from "@/shared/constants/endpoints";
import { formatMoney, formatNumber } from "@/shared/utils";

const sum = (record: Record<string, number>) => Object.values(record).reduce((a, b) => a + b, 0);

export default async function AdminDashboardPage() {
  const admin = await guardPage(PERMISSIONS.viewAdminDashboard, ROUTES.admin.login);
  const stats = await adminService.dashboard();

  return (
    <>
      <PageHeader eyebrow={admin.adminRole ? ADMIN_ROLE_LABEL[admin.adminRole] : "Admin"} title={`Karibu, ${admin.name.split(" ")[0]}`} description="Platform health across vendors, listings, reservations and impact." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Revenue processed" value={formatMoney(stats.revenueCents)} icon={<Wallet className="h-4 w-4" />} tone="ink" />
        <StatCard label="Reservations" value={formatNumber(sum(stats.reservations))} hint={`${stats.reservations.collected ?? 0} collected · ${stats.reservations.confirmed ?? 0} awaiting pickup`} icon={<CalendarRange className="h-4 w-4" />} />
        <StatCard label="Food rescued" value={`${formatNumber(stats.impact.foodSavedKg)} kg`} hint={`${formatNumber(stats.impact.co2AvoidedKg)} kg CO₂e avoided`} icon={<Leaf className="h-4 w-4" />} />
        <StatCard label="Vendors" value={formatNumber(sum(stats.vendors))} hint={`${stats.vendors.pending ?? 0} awaiting review`} icon={<Store className="h-4 w-4" />} tone="accent" />
        <StatCard label="Listings" value={formatNumber(sum(stats.listings))} hint={`${stats.listings.active ?? 0} active · ${stats.listings.removed ?? 0} removed`} icon={<ListChecks className="h-4 w-4" />} />
        <StatCard label="Users" value={formatNumber(sum(stats.users))} hint={`${stats.users.consumer ?? 0} buyers · ${stats.users.vendor ?? 0} vendors`} icon={<Users className="h-4 w-4" />} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <RevenueChart data={stats.revenueByDay} title="Platform revenue · last 14 days" />
        <Card>
          <p className="text-sm font-extrabold text-ink">Reservation pipeline</p>
          <div className="mt-4 space-y-3">
            {Object.entries(stats.reservations).map(([status, total]) => (
              <div key={status} className="flex items-center gap-3">
                <div className="w-32"><StatusPill status={status} /></div>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${(total / Math.max(sum(stats.reservations), 1)) * 100}%` }} />
                </div>
                <span className="w-10 text-right text-sm font-bold">{total}</span>
              </div>
            ))}
          </div>
          {(stats.vendors.pending ?? 0) > 0 && admin.permissions.has(PERMISSIONS.reviewVendors) && (
            <Link href={`${ROUTES.admin.vendors}?status=pending`} className="mt-6 block rounded-2xl bg-accent-50 p-4 text-sm font-bold text-accent-700 ring-1 ring-accent-100">
              {stats.vendors.pending} vendor application{stats.vendors.pending > 1 ? "s" : ""} waiting for review →
            </Link>
          )}
        </Card>
      </div>
    </>
  );
}
