import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { listingCommands, moderationSchema } from "@/modules/listing";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const POST = route<{ id: string }>(async (request, { params }) => {
  const admin = await requirePermission(PERMISSIONS.moderateListings);
  const { id } = await params;
  const { action, reason } = await parseBody(request, moderationSchema);
  await listingCommands.moderate(admin, id, action, reason);
  return ok({ done: true });
});
