import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { listingCommands, listingInputSchema } from "@/modules/listing";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const PUT = route<{ id: string }>(async (request, { params }) => {
  const user = await requirePermission(PERMISSIONS.manageOwnListings);
  const { id } = await params;
  return ok(await listingCommands.update(user, id, await parseBody(request, listingInputSchema)));
});

export const DELETE = route<{ id: string }>(async (_request, { params }) => {
  const user = await requirePermission(PERMISSIONS.manageOwnListings);
  const { id } = await params;
  await listingCommands.remove(user, id);
  return ok({ deleted: true });
});
