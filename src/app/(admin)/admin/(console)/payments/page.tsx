import { DataTable } from "@/components/shared/data-table";
import { Input } from "@/components/ui/form";
import { PageHeader, StatusPill } from "@/components/ui/primitives";
import { guardPage } from "@/modules/auth";
import { paymentService } from "@/modules/payment";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { ROUTES } from "@/shared/constants/endpoints";
import { formatDateTime, formatMoney } from "@/shared/utils";

export default async function AdminPaymentsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await guardPage(PERMISSIONS.viewPayments, ROUTES.admin.login);
  const { q } = await searchParams;
  const payments = await paymentService.list(q);

  return (
    <>
      <PageHeader title="Payments" description="Paystack transactions. Amounts are verified server-side before reservations are confirmed." />
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={q} placeholder="Search reference, buyer or vendor…" /></form>
      <DataTable
        rows={payments}
        rowKey={(p) => p.id}
        columns={[
          { header: "Reference", cell: (p) => <span className="font-mono text-xs">{p.reference}</span> },
          { header: "Provider", cell: (p) => <span className="capitalize">{p.provider}</span> },
          { header: "Buyer", cell: (p) => p.consumerName },
          { header: "Vendor", cell: (p) => <div><p className="font-semibold">{p.vendorName}</p><p className="text-xs text-stone-500">{p.listingTitle}</p></div> },
          { header: "Amount", cell: (p) => <b>{formatMoney(p.amountCents, p.currency)}</b> },
          { header: "Status", cell: (p) => <StatusPill status={p.status} /> },
          { header: "Paid", cell: (p) => (p.paidAt ? formatDateTime(p.paidAt) : "—") },
        ]}
      />
    </>
  );
}
