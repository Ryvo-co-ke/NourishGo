import { ok, parseBody, route } from "@/shared/http/api";
import { clientKey, rateLimit } from "@/shared/http/rate-limit";
import { accountSchema, authService, homeFor } from "@/modules/auth";

export const POST = route(async (request) => {
  rateLimit(clientKey(request, "register"), 5, 60 * 60_000);
  const user = await authService.register(await parseBody(request, accountSchema));
  return ok({ id: user.id, redirectTo: homeFor(user.role) }, 201);
});
