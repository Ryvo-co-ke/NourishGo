import Image from "next/image";
import Link from "next/link";
import { ActionButton } from "@/components/shared/action-button";
import { DataTable } from "@/components/shared/data-table";
import { Input } from "@/components/ui/form";
import { PageHeader, StatusPill } from "@/components/ui/primitives";
import { guardPage } from "@/modules/auth";
import { listingQueries } from "@/modules/listing";
import { FOOD_CATEGORY_META } from "@/shared/constants/food";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { formatDateTime, formatMoney } from "@/shared/utils";

export default async function AdminListingsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await guardPage(PERMISSIONS.moderateListings, ROUTES.admin.login);
  const { q } = await searchParams;
  const listings = await listingQueries.forAdmin(q);

  return (
    <>
      <PageHeader title="Food listings" description="Every listing on the platform. Remove anything unsafe or misleading." />
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={q} placeholder="Search title, vendor or area…" /></form>
      <DataTable
        rows={listings}
        rowKey={(l) => l.id}
        columns={[
          {
            header: "Listing",
            cell: (l) => (
              <div className="flex items-center gap-3">
                <span className="relative h-10 w-12 shrink-0 overflow-hidden rounded-lg bg-sand"><Image src={l.image} alt="" fill sizes="48px" className="object-cover" /></span>
                <div className="min-w-0">
                  <Link href={ROUTES.food(l.slug)} target="_blank" className="block truncate font-bold text-ink hover:text-brand-700">{l.title}</Link>
                  <p className="text-xs text-stone-500">{l.vendorName} · {FOOD_CATEGORY_META[l.category].label}</p>
                </div>
              </div>
            ),
          },
          { header: "Price", cell: (l) => <span><b>{formatMoney(l.rescuePriceCents)}</b> <s className="text-xs text-stone-400">{formatMoney(l.originalPriceCents)}</s></span> },
          { header: "Stock", cell: (l) => `${l.quantityAvailable}/${l.quantityTotal}` },
          { header: "Status", cell: (l) => <StatusPill status={l.status} /> },
          { header: "Pickup ends", cell: (l) => formatDateTime(l.pickupEnd) },
          {
            header: "Moderate",
            cell: (l) =>
              l.status === "removed" ? (
                <ActionButton endpoint={API.admin.listingModeration(l.id)} body={{ action: "restore" }}>Restore</ActionButton>
              ) : (
                <ActionButton endpoint={API.admin.listingModeration(l.id)} body={{ action: "remove" }} variant="ghost" promptReason="Reason for removal:">Remove</ActionButton>
              ),
          },
        ]}
      />
    </>
  );
}
