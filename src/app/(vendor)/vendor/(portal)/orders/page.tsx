import { DataTable } from "@/components/shared/data-table";
import { Input } from "@/components/ui/form";
import { PageHeader, StatusPill } from "@/components/ui/primitives";
import { reservationService } from "@/modules/reservation";
import { vendorContext } from "@/modules/vendor/vendor-context";
import { formatDateTime, formatMoney } from "@/shared/utils";

export default async function VendorOrdersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { vendor } = await vendorContext();
  const { q } = await searchParams;
  const orders = await reservationService.forVendor(vendor.id, undefined, q);

  return (
    <>
      <PageHeader title="Orders" description="Every reservation for your store. Paid orders show as confirmed until collected." />
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={q} placeholder="Search code, listing or customer…" /></form>
      <DataTable
        rows={orders}
        rowKey={(o) => o.id}
        emptyTitle="No orders yet"
        plainEmpty
        columns={[
          { header: "Customer", cell: (o) => <div><p className="font-bold text-ink">{o.consumerName}</p><p className="text-xs text-stone-500">{o.consumerEmail}</p></div> },
          { header: "Listing", cell: (o) => <span className="font-semibold">{o.listingTitle}</span> },
          { header: "Qty", cell: (o) => o.quantity },
          { header: "Total", cell: (o) => <span className="font-bold">{formatMoney(o.totalCents)}</span> },
          { header: "Status", cell: (o) => <StatusPill status={o.status} /> },
          { header: "Placed", cell: (o) => formatDateTime(o.createdAt) },
        ]}
      />
    </>
  );
}
