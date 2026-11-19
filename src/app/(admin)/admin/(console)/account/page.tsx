import { AccountDetails } from "@/components/dashboard/account-details";
import { guardPage } from "@/modules/auth";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { ROUTES } from "@/shared/constants/endpoints";

export default async function AdminAccountPage() {
  const user = await guardPage(PERMISSIONS.viewAdminDashboard, ROUTES.admin.login);
  return <AccountDetails user={user} />;
}
