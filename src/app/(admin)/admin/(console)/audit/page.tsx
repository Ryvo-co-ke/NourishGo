import { DataTable } from "@/components/shared/data-table";
import { Badge, PageHeader } from "@/components/ui/primitives";
import { auditService } from "@/modules/audit";
import { guardPage } from "@/modules/auth";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { ROUTES } from "@/shared/constants/endpoints";
import { formatDateTime } from "@/shared/utils";

export default async function AuditPage() {
  await guardPage(PERMISSIONS.viewAudit, ROUTES.admin.login);
  const entries = await auditService.list();

  return (
    <>
      <PageHeader title="Audit log" description="An immutable trail of every privileged action." />
      <DataTable
        rows={entries}
        rowKey={(e) => e.id}
        columns={[
          { header: "When", cell: (e) => <span className="whitespace-nowrap text-xs">{formatDateTime(e.createdAt)}</span> },
          { header: "Actor", cell: (e) => <span className="text-xs font-semibold">{e.actorLabel}</span> },
          { header: "Action", cell: (e) => <Badge tone="green">{e.action}</Badge> },
          { header: "Entity", cell: (e) => <span className="font-mono text-[11px] text-stone-500">{e.entityType}{e.entityId ? ` · ${e.entityId.slice(0, 8)}` : ""}</span> },
          { header: "Details", cell: (e) => <code className="block max-w-xs truncate text-[11px] text-stone-500">{JSON.stringify(e.metadata)}</code> },
        ]}
      />
    </>
  );
}
