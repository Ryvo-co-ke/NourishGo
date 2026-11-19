import { donorService, donorApplicationSchema } from "@/modules/donor";
import { ok, parseBody, route } from "@/shared/http/api";

export const POST = route(async (request) => {
  const application = await donorService.apply(await parseBody(request, donorApplicationSchema));
  return ok({ id: application.id }, 201);
});
