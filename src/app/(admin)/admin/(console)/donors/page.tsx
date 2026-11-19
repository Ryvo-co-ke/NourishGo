import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/ui/primitives";
import { guardPage } from "@/modules/auth";
import { donorService } from "@/modules/donor";
import { ROUTES } from "@/shared/constants/endpoints";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { formatDateTime } from "@/shared/utils";

const DONATION_LABELS: Record<string, string> = {
  surplus_food: "Surplus food",
  funding: "Funding",
  other: "Other support",
} as const;

export default async function AdminDonorsPage() {
  await guardPage(PERMISSIONS.reviewDonors, ROUTES.admin.login);
  const requests = await donorService.list();

  return (
    <>
      <PageHeader title="Donor requests" description="Review people and organizations offering support to NourishGo." />
      <DataTable
        rows={requests}
        rowKey={(request) => request.id}
        emptyTitle="No donor requests yet"
        emptyDescription="New requests submitted through the donor page will appear here."
        columns={[
          {
            header: "Donor",
            cell: (request) => (
              <div>
                <p className="font-bold text-ink">{request.name}</p>
                {request.organization && <p className="text-xs text-stone-500">{request.organization}</p>}
                <a href={`mailto:${request.email}`} className="text-xs text-brand-700 hover:underline">{request.email}</a>
                <p className="text-xs text-stone-500">{request.phone}</p>
              </div>
            ),
          },
          {
            header: "Offer",
            cell: (request) => (
              <div>
                <p className="font-semibold">{DONATION_LABELS[request.donationType] ?? request.donationType}</p>
                <p className="text-xs text-stone-500">{request.city}</p>
              </div>
            ),
          },
          { header: "Details", cell: (request) => <p className="max-w-md whitespace-pre-wrap text-sm">{request.details}</p> },
          { header: "Received", cell: (request) => formatDateTime(request.createdAt) },
        ]}
      />
    </>
  );
}
