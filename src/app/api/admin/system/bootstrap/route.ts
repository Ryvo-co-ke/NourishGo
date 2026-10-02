import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { ok, parseBody, route } from "@/shared/http/api";
import { clientKey, rateLimit } from "@/shared/http/rate-limit";
import { systemService } from "@/modules/system";
import { env } from "@/shared/config/env";
import { Errors } from "@/shared/errors";

const safeEqual = (a: string, b: string) => {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};

/**
 * REST trigger for the super-admin bootstrap. Only works while
 * BOOTSTRAP_SUPER_ADMIN=true and the caller proves they hold the env credentials.
 */
export const POST = route(async (request) => {
  rateLimit(clientKey(request, "bootstrap"), 5, 60 * 60_000);
  const config = env();
  if (!config.BOOTSTRAP_SUPER_ADMIN) throw Errors.forbidden("Bootstrap is disabled (BOOTSTRAP_SUPER_ADMIN=false).");
  const body = await parseBody(request, z.object({ email: z.string().email(), password: z.string().min(8) }));
  const valid =
    body.email.toLowerCase() === config.SUPER_ADMIN_EMAIL.toLowerCase() && safeEqual(body.password, config.SUPER_ADMIN_PASSWORD);
  if (!valid) throw Errors.forbidden("Credentials do not match the configured super admin.");
  return ok({ result: await systemService.bootstrapSuperAdmin() });
});
