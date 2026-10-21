import type { ReactNode } from "react";
import type { CurrentUser } from "@/modules/auth";
import { ROUTES } from "@/shared/constants/endpoints";
import { ADMIN_ROLE_LABEL } from "@/shared/constants/permissions";
import { filterNav, type NavSection } from "@/shared/constants/navigation";
import { DashboardHeader } from "./dashboard-header";
import { Sidebar } from "./sidebar";

/** Layout shared by the vendor portal and admin console. */
export function DashboardShell({ user, catalogue, loginHref, avatarUrl, children }: { user: CurrentUser; catalogue: NavSection[]; loginHref: string; avatarUrl?: string | null; children: ReactNode }) {
  const sections = filterNav(catalogue, user.permissions);
  const roleLabel = user.adminRole ? ADMIN_ROLE_LABEL[user.adminRole] : user.role === "vendor" ? "Vendor" : "Member";
  const accountHref = user.role === "vendor" ? ROUTES.vendor.account : ROUTES.admin.account;
  const profileAvatar = user.avatarUrl ?? avatarUrl;
  return (
    <div className="min-h-screen bg-stone-50/60">
      <Sidebar sections={sections} user={{ name: user.name, email: user.email, roleLabel, avatarUrl: profileAvatar }} loginHref={loginHref} />
      <main className="lg:pl-[256px]">
        <DashboardHeader
          user={{ name: user.name, email: user.email, roleLabel, avatarUrl: profileAvatar }}
          sections={sections}
          accountHref={accountHref}
          loginHref={loginHref}
        />
        <div className="w-full px-4 py-8 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
