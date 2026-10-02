import { ok, route } from "@/shared/http/api";
import { requireUser } from "@/modules/auth";
import { paymentService } from "@/modules/payment";

export const GET = route<{ reference: string }>(async (_request, { params }) => {
  await requireUser();
  const { reference } = await params;
  return ok(await paymentService.confirm(reference));
});
