import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { guardPage } from "@/modules/auth";
import { ADMIN_NAV } from "@/shared/constants/navigation";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { ROUTES } from "@/shared/constants/endpoints";

export const dynamic = "force-dynamic";

export default async function AdminConsoleLayout({ children }: { children: ReactNode }) {
  const user = await guardPage(PERMISSIONS.viewAdminDashboard, ROUTES.admin.login);
  return (
    <DashboardShell user={user} catalogue={ADMIN_NAV} loginHref={ROUTES.admin.login}>
      {children}
    </DashboardShell>
  );
}
