import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { businessSchema, vendorService } from "@/modules/vendor";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const PUT = route(async (request) => {
  const user = await requirePermission(PERMISSIONS.manageOwnListings);
  return ok(await vendorService.updateProfile(user, await parseBody(request, businessSchema)));
});
