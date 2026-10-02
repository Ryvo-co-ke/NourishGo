import Link from "next/link";
import type { ReactNode } from "react";
import { Check, Clock3, ShieldCheck, ShieldX } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { buttonClass } from "@/components/ui/primitives";
import { vendorContext } from "@/modules/vendor/vendor-context";
import { VENDOR_NAV } from "@/shared/constants/navigation";
import { ROUTES } from "@/shared/constants/endpoints";

export const dynamic = "force-dynamic";

const NOTICE = {
  pending: { Icon: Clock3, title: "Your application is under review", body: "Our team verifies every vendor for food safety. You'll be notified as soon as your store is approved — usually within 24 hours." },
  rejected: { Icon: ShieldX, title: "Your application needs changes", body: "" },
  suspended: { Icon: ShieldX, title: "Your store is suspended", body: "" },
} as const;

function ApplicationProgress({ status }: { status: string }) {
  const steps = [
    { label: "Application submitted", complete: true },
    { label: "Food safety review", complete: status !== "pending" },
    { label: status === "rejected" ? "Changes requested" : status === "suspended" ? "Store suspended" : "Decision" , complete: false },
  ];
  const currentStep = status === "pending" ? 1 : 2;

  return (
    <ol className="mt-8 space-y-0 text-left">
      {steps.map((step, index) => {
        const complete = step.complete || (status === "pending" && index === 0);
        const current = index === currentStep;
        const Icon = complete ? Check : index === 1 && current ? ShieldCheck : Clock3;
        return (
          <li key={step.label} className="flex min-h-14 gap-3">
            <span className="flex flex-col items-center">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${complete ? "bg-brand-600 text-white" : current ? "bg-accent-100 text-accent-700" : "bg-stone-100 text-stone-400"}`}>
                <Icon className="h-4 w-4" />
              </span>
              {index < steps.length - 1 && <span className={`my-1 w-px flex-1 ${complete ? "bg-brand-300" : "bg-stone-200"}`} />}
            </span>
            <span className={`pt-1.5 text-sm font-bold ${current ? "text-ink" : complete ? "text-brand-800" : "text-stone-400"}`}>
              {step.label}
              {current && status === "pending" && <span className="mt-1 block text-xs font-medium text-stone-500">We&apos;ll email you when there&apos;s an update.</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default async function VendorPortalLayout({ children }: { children: ReactNode }) {
  const { user, vendor } = await vendorContext();
  const notice = vendor.status === "approved" ? null : NOTICE[vendor.status];

  return (
    <DashboardShell user={user} catalogue={VENDOR_NAV} loginHref={ROUTES.vendor.login} avatarUrl={vendor.logoUrl ?? vendor.coverUrl}>
      {notice ? (
        <div className="mx-auto max-w-xl rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="text-center">
            <notice.Icon className="mx-auto h-12 w-12 text-accent-500" />
            <h1 className="mt-4 text-2xl font-extrabold text-ink">{notice.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-500">{vendor.statusReason ?? notice.body}</p>
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-stone-400">{vendor.businessName}</p>
          </div>
          <ApplicationProgress status={vendor.status} />
          <div className="text-center">
            <Link href={ROUTES.home} className={`${buttonClass("outline")} mt-6`}>Back to marketplace</Link>
          </div>
        </div>
      ) : (
        children
      )}
    </DashboardShell>
  );
}
