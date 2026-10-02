import { ok, parseBody, route } from "@/shared/http/api";
import { clientKey, rateLimit } from "@/shared/http/rate-limit";
import { passwordResetService, performResetSchema } from "@/modules/auth/password-reset.service";
import { ROUTES } from "@/shared/constants/endpoints";

export const POST = route(async (request) => {
  rateLimit(clientKey(request, "reset"), 10, 15 * 60_000);
  const { token, password } = await parseBody(request, performResetSchema);
  await passwordResetService.perform(token, password);
  return ok({ redirectTo: ROUTES.login });
});
