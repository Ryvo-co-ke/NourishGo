import Link from "next/link";
import { ActionButton } from "@/components/shared/action-button";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader, StatusPill } from "@/components/ui/primitives";
import { guardPage } from "@/modules/auth";
import { listingQueries } from "@/modules/listing";
import { MAX_VENDOR_STRIKES } from "@/domain/vendor/vendor-status";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { formatDateTime } from "@/shared/utils";

export default async function ModerationPage() {
  await guardPage(PERMISSIONS.moderateListings, ROUTES.admin.login);
  const flags = await listingQueries.openFlags();

  return (
    <>
      <PageHeader title="Moderation queue" description={`Reports from buyers. Upholding removes the listing and adds a strike — ${MAX_VENDOR_STRIKES} strikes suspends the vendor automatically.`} />
      <DataTable
        rows={flags}
        rowKey={(f) => f.id}
        emptyTitle="Queue is clear"
        emptyDescription="No open reports right now. Nice."
        columns={[
          { header: "Listing", cell: (f) => <div><Link href={ROUTES.food(f.listingSlug)} target="_blank" className="font-bold text-ink hover:text-brand-700">{f.listingTitle}</Link><p className="text-xs text-stone-500">{f.vendorName} · {f.vendorStrikes} strike(s)</p></div> },
          { header: "Report", cell: (f) => <p className="max-w-sm text-sm">{f.reason}</p> },
          { header: "Reporter", cell: (f) => f.reporterName ?? "Anonymous" },
          { header: "Listing status", cell: (f) => <StatusPill status={f.listingStatus} /> },
          { header: "Reported", cell: (f) => formatDateTime(f.createdAt) },
          {
            header: "Decision",
            cell: (f) => (
              <div className="flex gap-1.5">
                <ActionButton endpoint={API.admin.flagResolution(f.id)} body={{ action: "uphold" }} variant="danger" confirm="Uphold: remove the listing and strike the vendor?">Uphold</ActionButton>
                <ActionButton endpoint={API.admin.flagResolution(f.id)} body={{ action: "dismiss" }}>Dismiss</ActionButton>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
