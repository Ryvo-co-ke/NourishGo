import { ok, parseBody, route } from "@/shared/http/api";
import { requireUser } from "@/modules/auth";
import { mediaService, uploadTargetSchema } from "@/modules/media";
import { Errors } from "@/shared/errors";

export const POST = route(async (request) => {
  const user = await requireUser();
  const { target } = await parseBody(request, uploadTargetSchema);
  if (user.role === "consumer" && target !== "avatars") throw Errors.forbidden();
  if (user.role !== "consumer" && target === "avatars") throw Errors.forbidden();
  return ok(mediaService.signUpload(user.id, target));
});
