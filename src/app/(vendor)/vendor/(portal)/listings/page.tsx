import Image from "next/image";
import Link from "next/link";
import { ActionButton } from "@/components/shared/action-button";
import { ConfirmationLink } from "@/components/shared/confirmation-link";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader, StatusPill, buttonClass } from "@/components/ui/primitives";
import { listingQueries } from "@/modules/listing";
import { vendorContext } from "@/modules/vendor/vendor-context";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { formatDateTime, formatMoney } from "@/shared/utils";

export default async function VendorListingsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { vendor } = await vendorContext();
  const { q } = await searchParams;
  const listings = await listingQueries.forVendor(vendor.id, q);

  return (
    <>
      <PageHeader title="My listings" description="Edit, pause or remove your rescue listings." actions={<Link href={ROUTES.vendor.newListing} className={buttonClass("primary")}>+ New listing</Link>} />
      <DataTable
        rows={listings}
        rowKey={(l) => l.id}
        emptyTitle="No listings yet"
        emptyDescription="Publish your first surplus listing — it takes about a minute."
        columns={[
          {
            header: "Listing",
            cell: (l) => (
              <div className="flex items-center gap-3">
                <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-sand"><Image src={l.image} alt="" fill sizes="56px" className="object-cover" /></span>
                <div className="min-w-0">
                  <p className="truncate font-bold text-ink">{l.title}</p>
                  <p className="text-xs text-stone-500">{l.discountPct}% off</p>
                </div>
              </div>
            ),
          },
          { header: "Status", cell: (l) => <StatusPill status={new Date(l.pickupEnd).getTime() < Date.now() && l.status === "active" ? "expired" : l.status} /> },
          { header: "Price", cell: (l) => <span className="font-bold">{formatMoney(l.rescuePriceCents)}</span> },
          { header: "Stock", cell: (l) => `${l.quantityAvailable} / ${l.quantityTotal}` },
          { header: "Pickup ends", cell: (l) => formatDateTime(l.pickupEnd) },
          {
            header: "Actions",
            cell: (l) => (
              <div className="flex flex-wrap gap-1.5">
                <ConfirmationLink
                  href={ROUTES.vendor.editListing(l.id)}
                  title="Edit this listing?"
                  message={`Continue to the editor for “${l.title}”? You can review and save changes there.`}
                  confirmLabel="Continue to edit"
                  className={buttonClass("outline", "sm")}
                >Edit</ConfirmationLink>
                {l.status === "active" && <ActionButton endpoint={API.listings.status(l.id)} body={{ status: "paused" }} confirm={`Pause “${l.title}”? Customers will no longer be able to reserve it until you resume the listing.`}>Pause</ActionButton>}
                {l.status === "paused" && <ActionButton endpoint={API.listings.status(l.id)} body={{ status: "active" }} variant="primary" confirm={`Resume “${l.title}”? Customers will be able to reserve it again.`}>Resume</ActionButton>}
                <ActionButton endpoint={API.listings.remove(l.id)} method="DELETE" variant="ghost" confirm={`Delete “${l.title}” and its photos? This cannot be undone.`}>Delete</ActionButton>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
