import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { vendorService, vendorVerificationSchema } from "@/modules/vendor";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const PATCH = route<{ id: string }>(async (request, { params }) => {
  const admin = await requirePermission(PERMISSIONS.reviewVendors);
  const { id } = await params;
  const { verified } = await parseBody(request, vendorVerificationSchema);
  return ok(await vendorService.setVerified(admin, id, verified));
});
