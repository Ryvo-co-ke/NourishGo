import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { imagePatchSchema, listingCommands } from "@/modules/listing";
import { PERMISSIONS } from "@/shared/constants/permissions";

type Params = { id: string; imageId: string };

export const PATCH = route<Params>(async (request, { params }) => {
  const user = await requirePermission(PERMISSIONS.manageOwnListings);
  const { id, imageId } = await params;
  return ok(await listingCommands.updateImage(user, id, imageId, await parseBody(request, imagePatchSchema)));
});

export const DELETE = route<Params>(async (_request, { params }) => {
  const user = await requirePermission(PERMISSIONS.manageOwnListings);
  const { id, imageId } = await params;
  await listingCommands.removeImage(user, id, imageId);
  return ok({ deleted: true });
});
