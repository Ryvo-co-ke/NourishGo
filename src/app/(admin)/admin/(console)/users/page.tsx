import { ActionButton } from "@/components/shared/action-button";
import { DataTable } from "@/components/shared/data-table";
import { Input } from "@/components/ui/form";
import { Badge, PageHeader, StatusPill } from "@/components/ui/primitives";
import { adminService } from "@/modules/admin";
import { guardPage } from "@/modules/auth";
import { ADMIN_ROLE_LABEL, PERMISSIONS } from "@/shared/constants/permissions";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { formatDateTime } from "@/shared/utils";

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const admin = await guardPage(PERMISSIONS.manageUsers, ROUTES.admin.login);
  const { q } = await searchParams;
  const users = await adminService.listUsers({ q, limit: 200 });

  return (
    <>
      <PageHeader title="Users" description="Buyers, vendors and staff. Suspended and archived accounts cannot sign in." />
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={q} placeholder="Search name or email…" /></form>
      <DataTable
        rows={users}
        rowKey={(u) => u.id}
        columns={[
          { header: "Name", cell: (u) => <div><p className="font-bold text-ink">{u.name}</p><p className="text-xs text-stone-500">{u.email}</p></div> },
          { header: "Role", cell: (u) => <Badge tone={u.role === "admin" ? "ink" : u.role === "vendor" ? "amber" : "green"}>{u.adminRole ? ADMIN_ROLE_LABEL[u.adminRole] : u.role}</Badge> },
          { header: "Status", cell: (u) => u.archivedAt ? <Badge tone="stone">Archived</Badge> : <StatusPill status={u.status} /> },
          { header: "Last login", cell: (u) => (u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "—") },
          { header: "Joined", cell: (u) => formatDateTime(u.createdAt) },
          {
            header: "Actions",
            cell: (u) =>
              u.id === admin.id ? (
                <span className="text-xs text-stone-400">You</span>
              ) : u.archivedAt ? (
                <span className="text-xs text-stone-400">Archived</span>
              ) : u.status === "active" ? (
                <ActionButton endpoint={API.admin.userStatus(u.id)} method="PATCH" body={{ status: "suspended" }} variant="ghost" confirm={`Suspend ${u.name}?`}>Suspend</ActionButton>
              ) : (
                <ActionButton endpoint={API.admin.userStatus(u.id)} method="PATCH" body={{ status: "active" }} variant="primary">Reactivate</ActionButton>
              ),
          },
        ]}
      />
    </>
  );
}
