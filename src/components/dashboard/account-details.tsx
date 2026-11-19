import Link from "next/link";
import { ArrowUpRight, ShieldCheck, UserRound } from "lucide-react";
import type { CurrentUser } from "@/modules/auth";
import { ADMIN_ROLE_LABEL, type Permission } from "@/shared/constants/permissions";
import { Card, PageHeader } from "@/components/ui/primitives";

const PERMISSION_LABELS: Record<Permission, string> = {
  "reservation:create": "Reserve food",
  "listing:manage_own": "Manage your listings",
  "reservation:verify_pickup": "Verify customer pickups",
  "vendor:view_sales": "View your sales",
  "admin:dashboard": "View the admin dashboard",
  "vendor:review": "Review vendor applications",
  "donor:review": "Review donor requests",
  "listing:moderate": "Moderate food listings",
  "reservation:view_all": "View all reservations",
  "payment:view_all": "View payments",
  "user:manage": "Manage users",
  "audit:view": "View the audit log",
  "system:run": "Run system tasks",
};

export function AccountDetails({
  user,
  storeName,
  storeHref,
}: {
  user: CurrentUser;
  storeName?: string;
  storeHref?: string;
}) {
  const role = user.adminRole ? ADMIN_ROLE_LABEL[user.adminRole] : user.role === "vendor" ? "Vendor" : "Member";
  const permissions = [...user.permissions].map((permission) => PERMISSION_LABELS[permission]);

  return (
    <>
      <PageHeader title="My account" description="Your account details and portal access." />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,1fr)]">
        <Card className="p-0">
          <div className="flex items-center gap-3 border-b border-stone-100 p-5 sm:p-6">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <UserRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-extrabold text-ink">Personal details</h2>
              <p className="text-xs text-stone-500">Your NourishGo sign-in identity.</p>
            </div>
          </div>
          <dl className="grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <dt className="text-xs font-bold text-stone-500">Full name</dt>
              <dd className="mt-1 break-words text-sm font-semibold text-ink">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-stone-500">Email address</dt>
              <dd className="mt-1 break-all text-sm font-semibold text-ink">{user.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-stone-500">Portal role</dt>
              <dd className="mt-1 text-sm font-semibold text-ink">{role}</dd>
            </div>
            {storeName && (
              <div>
                <dt className="text-xs font-bold text-stone-500">Store</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{storeName}</dd>
              </div>
            )}
          </dl>
          {storeHref && (
            <div className="border-t border-stone-100 px-5 py-4 sm:px-6">
              <Link href={storeHref} className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-800">
                Manage store profile <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-extrabold text-ink">Portal access</h2>
              <p className="text-xs text-stone-500">Actions available to your account.</p>
            </div>
          </div>
          <ul className="mt-5 space-y-2.5">
            {permissions.map((permission) => (
              <li key={permission} className="flex items-start gap-2 text-sm text-stone-600">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                {permission}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
