import { ok, parseBody, route } from "@/shared/http/api";
import { clientKey, rateLimit } from "@/shared/http/rate-limit";
import { passwordResetService, requestResetSchema } from "@/modules/auth/password-reset.service";

export const POST = route(async (request) => {
  rateLimit(clientKey(request, "forgot"), 5, 15 * 60_000);
  const { email } = await parseBody(request, requestResetSchema);
  await passwordResetService.request(email);
  // Always the same answer, so the endpoint cannot reveal who has an account.
  return ok({ sent: true });
});
