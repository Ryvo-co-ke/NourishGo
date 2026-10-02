import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { listingCommands, listingStatusSchema } from "@/modules/listing";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const POST = route<{ id: string }>(async (request, { params }) => {
  const user = await requirePermission(PERMISSIONS.manageOwnListings);
  const { id } = await params;
  const { status } = await parseBody(request, listingStatusSchema);
  return ok(await listingCommands.setStatus(user, id, status));
});
