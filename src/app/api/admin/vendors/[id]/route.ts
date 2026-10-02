import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { vendorDecisionSchema, vendorService } from "@/modules/vendor";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const POST = route<{ id: string }>(async (request, { params }) => {
  const admin = await requirePermission(PERMISSIONS.reviewVendors);
  const { id } = await params;
  return ok(await vendorService.decide(admin, id, await parseBody(request, vendorDecisionSchema)));
});
