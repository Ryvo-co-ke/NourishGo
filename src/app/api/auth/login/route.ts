import { ok, parseBody, route } from "@/shared/http/api";
import { clientKey, rateLimit } from "@/shared/http/rate-limit";
import { authService, homeFor, loginSchema } from "@/modules/auth";

export const POST = route(async (request) => {
  rateLimit(clientKey(request, "login"), 10, 10 * 60_000);
  const user = await authService.login(await parseBody(request, loginSchema));
  return ok({ id: user.id, role: user.role, redirectTo: homeFor(user.role) });
});
