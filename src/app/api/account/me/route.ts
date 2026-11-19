import { authService, profileUpdateSchema, requireUser } from "@/modules/auth";
import { ok, parseBody, route } from "@/shared/http/api";

export const PATCH = route(async (request) => {
  const current = await requireUser();
  return ok(await authService.updateOwnProfile(current, await parseBody(request, profileUpdateSchema)));
});

export const DELETE = route(async () => {
  const current = await requireUser();
  await authService.deleteOwnAccount(current);
  return ok({ done: true });
});
