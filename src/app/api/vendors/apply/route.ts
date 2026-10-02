import { ok, parseBody, route } from "@/shared/http/api";
import { authService } from "@/modules/auth";
import { vendorApplicationSchema, vendorService } from "@/modules/vendor";
import { ROUTES } from "@/shared/constants/endpoints";

export const POST = route(async (request) => {
  const current = await authService.currentUser();
  const vendor = await vendorService.apply(current, await parseBody(request, vendorApplicationSchema));
  return ok({ id: vendor.id, redirectTo: ROUTES.vendor.dashboard }, 201);
});
