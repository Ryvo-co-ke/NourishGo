import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { listingCommands, listingQueries } from "@/modules/listing";
import { imageRefSchema } from "@/modules/media";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const GET = route<{ id: string }>(async (_request, { params }) => {
  const { id } = await params;
  return ok(await listingQueries.images(id));
});

export const POST = route<{ id: string }>(async (request, { params }) => {
  const user = await requirePermission(PERMISSIONS.manageOwnListings);
  const { id } = await params;
  return ok(await listingCommands.addImage(user, id, await parseBody(request, imageRefSchema)), 201);
});
