import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { createReservationSchema, reservationService } from "@/modules/reservation";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const POST = route(async (request) => {
  const user = await requirePermission(PERMISSIONS.reserveFood);
  const input = await parseBody(request, createReservationSchema);
  return ok(await reservationService.create(user, input, request.nextUrl.origin), 201);
});
