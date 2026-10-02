import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { flagResolutionSchema, listingCommands } from "@/modules/listing";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const POST = route<{ id: string }>(async (request, { params }) => {
  const admin = await requirePermission(PERMISSIONS.moderateListings);
  const { id } = await params;
  const { action } = await parseBody(request, flagResolutionSchema);
  await listingCommands.resolveFlag(admin, id, action);
  return ok({ done: true });
});
