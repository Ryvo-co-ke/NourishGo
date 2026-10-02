import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { reservationService, verifyPickupSchema } from "@/modules/reservation";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const POST = route(async (request) => {
  const user = await requirePermission(PERMISSIONS.verifyPickup);
  const { code } = await parseBody(request, verifyPickupSchema);
  return ok(await reservationService.verifyPickup(user, code));
});
