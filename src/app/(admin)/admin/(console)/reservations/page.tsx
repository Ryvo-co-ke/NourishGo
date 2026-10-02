import { DataTable } from "@/components/shared/data-table";
import { Input } from "@/components/ui/form";
import { PageHeader, StatusPill } from "@/components/ui/primitives";
import { guardPage } from "@/modules/auth";
import { reservationService } from "@/modules/reservation";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { ROUTES } from "@/shared/constants/endpoints";
import { formatDateTime, formatMoney } from "@/shared/utils";

export default async function AdminReservationsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await guardPage(PERMISSIONS.viewReservations, ROUTES.admin.login);
  const { q } = await searchParams;
  const reservations = await reservationService.all(q);

  return (
    <>
      <PageHeader title="Reservations" description="Latest 200 reservations across all vendors." />
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={q} placeholder="Search code, listing or customer…" /></form>
      <DataTable
        rows={reservations}
        rowKey={(r) => r.id}
        columns={[
          { header: "Code", cell: (r) => <span className="font-mono text-xs font-bold">{r.pickupCode}</span> },
          { header: "Buyer", cell: (r) => <div><p className="font-semibold">{r.consumerName}</p><p className="text-xs text-stone-500">{r.consumerEmail}</p></div> },
          { header: "Listing", cell: (r) => <div><p className="font-semibold">{r.listingTitle}</p><p className="text-xs text-stone-500">{r.vendorName}</p></div> },
          { header: "Qty", cell: (r) => r.quantity },
          { header: "Total", cell: (r) => <b>{formatMoney(r.totalCents)}</b> },
          { header: "Status", cell: (r) => <StatusPill status={r.status} /> },
          { header: "Created", cell: (r) => formatDateTime(r.createdAt) },
        ]}
      />
    </>
  );
}
