import { ok, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { auditService } from "@/modules/audit";
import { systemService } from "@/modules/system";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const POST = route(async () => {
  const admin = await requirePermission(PERMISSIONS.runSystemTasks);
  const result = await systemService.seed();
  await auditService.record(admin, "system.seed_requested", { type: "system" }, { result });
  return ok({ result });
});
