import { ok, route } from "@/shared/http/api";
import { requireUser } from "@/modules/auth";
import { reservationService } from "@/modules/reservation";

export const POST = route<{ id: string }>(async (_request, { params }) => {
  const user = await requireUser();
  const { id } = await params;
  return ok(await reservationService.cancel(user, id));
});
