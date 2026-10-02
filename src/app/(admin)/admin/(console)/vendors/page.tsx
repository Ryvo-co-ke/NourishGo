import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { ActionButton } from "@/components/shared/action-button";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader, StatusPill } from "@/components/ui/primitives";
import { guardPage } from "@/modules/auth";
import { vendorService } from "@/modules/vendor";
import { VENDOR_STATUSES, type VendorStatus } from "@/domain/vendor/vendor-status";
import { BUSINESS_TYPE_LABEL } from "@/shared/constants/food";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { cn, formatDateTime } from "@/shared/utils";

export default async function AdminVendorsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await guardPage(PERMISSIONS.reviewVendors, ROUTES.admin.login);
  const { status, q } = await searchParams;
  const filter = VENDOR_STATUSES.includes(status as VendorStatus) ? (status as VendorStatus) : undefined;
  const vendors = await vendorService.list(filter, q);

  return (
    <>
      <PageHeader title="Vendors" description="Review applications, approve stores and handle suspensions." />
      <div className="mb-4 flex flex-wrap gap-2">
        {[undefined, ...VENDOR_STATUSES].map((s) => (
          <Link key={s ?? "all"} href={s ? `${ROUTES.admin.vendors}?status=${s}` : ROUTES.admin.vendors} className={cn("rounded-full px-3.5 py-1.5 text-xs font-bold capitalize", filter === s ? "bg-brand-600 text-white" : "bg-white text-stone-600 ring-1 ring-stone-200")}>
            {s ?? "All"}
          </Link>
        ))}
      </div>
      <form className="mb-4 max-w-sm"><input name="q" defaultValue={q} placeholder="Search business, owner or area…" className="h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" /></form>
      <DataTable
        rows={vendors}
        rowKey={(v) => v.id}
        emptyTitle="No vendors in this state"
        columns={[
          { header: "Business", cell: (v) => <div><p className="font-bold text-ink">{v.businessName}</p><p className="text-xs text-stone-500">{BUSINESS_TYPE_LABEL[v.businessType]} · {v.neighborhood}, {v.city}</p>{v.isVerified && <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-brand-700"><BadgeCheck className="h-3.5 w-3.5" /> Verified vendor</span>}</div> },
          { header: "Owner", cell: (v) => <div><p className="font-semibold">{v.ownerName}</p><p className="text-xs text-stone-500">{v.ownerEmail}</p></div> },
          { header: "Licence", cell: (v) => <span className="font-mono text-xs">{v.licenseNumber ?? "—"}</span> },
          { header: "Status", cell: (v) => <div className="space-y-1"><StatusPill status={v.status} />{v.strikes > 0 && <p className="text-[11px] font-bold text-red-600">{v.strikes} strike{v.strikes > 1 ? "s" : ""}</p>}</div> },
          { header: "Applied", cell: (v) => formatDateTime(v.createdAt) },
          {
            header: "Actions",
            cell: (v) => (
              <div className="flex flex-wrap gap-1.5">
                {(v.status === "pending" || v.status === "rejected") && <ActionButton endpoint={API.admin.vendorDecision(v.id)} body={{ decision: "approve" }} variant="primary">Approve</ActionButton>}
                {v.status === "pending" && <ActionButton endpoint={API.admin.vendorDecision(v.id)} body={{ decision: "reject" }} promptReason="Reason for rejection (sent to the vendor):">Reject</ActionButton>}
                {v.status === "approved" && <ActionButton endpoint={API.admin.vendorDecision(v.id)} body={{ decision: "suspend" }} variant="ghost" promptReason="Reason for suspension:">Suspend</ActionButton>}
                {v.status === "suspended" && <ActionButton endpoint={API.admin.vendorDecision(v.id)} body={{ decision: "reinstate" }} variant="primary">Reinstate</ActionButton>}
                {v.status === "approved" && <ActionButton endpoint={API.admin.vendorVerification(v.id)} method="PATCH" body={{ verified: !v.isVerified }} variant={v.isVerified ? "ghost" : "outline"}>{v.isVerified ? "Remove badge" : "Verify vendor"}</ActionButton>}
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
