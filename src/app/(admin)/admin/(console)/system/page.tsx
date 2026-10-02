import { ActionButton } from "@/components/shared/action-button";
import { Card, PageHeader } from "@/components/ui/primitives";
import { guardPage } from "@/modules/auth";
import { env, isCloudinaryConfigured } from "@/shared/config/env";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { API, ROUTES } from "@/shared/constants/endpoints";

function Flag({ label, on, detail }: { label: string; on: boolean; detail: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-stone-100 py-3 last:border-0">
      <div>
        <p className="font-mono text-sm font-bold text-ink">{label}</p>
        <p className="text-xs text-stone-500">{detail}</p>
      </div>
      <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${on ? "bg-brand-50 text-brand-700" : "bg-stone-100 text-stone-500"}`}>{on ? "ON" : "OFF"}</span>
    </div>
  );
}

export default async function SystemPage() {
  await guardPage(PERMISSIONS.runSystemTasks, ROUTES.admin.login);
  const config = env();

  return (
    <>
      <PageHeader title="System tasks" description="Environment-controlled operations. Values are read from .env and never shown." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <p className="mb-2 text-sm font-extrabold text-ink">Configuration</p>
          <Flag label="BOOTSTRAP_SUPER_ADMIN" on={config.BOOTSTRAP_SUPER_ADMIN} detail="Create/repair the super admin from SUPER_ADMIN_* on boot" />
          <Flag label="SEED_ENABLED" on={config.SEED_ENABLED} detail="Load demo data on boot (idempotent)" />
          <Flag label="SEED_RESET_DATABASE" on={config.SEED_RESET_DATABASE} detail="Wipe everything before seeding — dangerous" />
          <Flag label="PAYSTACK_SECRET_KEY" on={Boolean(config.PAYSTACK_SECRET_KEY)} detail={config.PAYSTACK_SECRET_KEY ? "Live Paystack gateway" : "Simulated gateway (demo payments)"} />
          <Flag label="CLOUDINARY_*" on={isCloudinaryConfigured()} detail="Signed direct image uploads" />
        </Card>
        <Card>
          <p className="text-sm font-extrabold text-ink">Run now</p>
          <p className="mt-1 text-sm text-stone-500">Seeding only runs when SEED_ENABLED=true and skips if demo data already exists.</p>
          <div className="mt-4">
            <ActionButton endpoint={API.admin.seed} variant="primary" size="md" confirm="Run the seeder now?">Run seeder</ActionButton>
          </div>
          <p className="mt-6 text-xs leading-relaxed text-stone-500">
            Super-admin bootstrap is also exposed at <code className="rounded bg-stone-100 px-1">POST {API.admin.bootstrap}</code> with the env email + password in the body. It refuses to run while BOOTSTRAP_SUPER_ADMIN=false.
          </p>
        </Card>
      </div>
    </>
  );
}
