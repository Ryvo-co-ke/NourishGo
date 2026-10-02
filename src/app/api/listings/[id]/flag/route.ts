import { ok, parseBody, route } from "@/shared/http/api";
import { requireUser } from "@/modules/auth";
import { flagSchema, listingCommands } from "@/modules/listing";

export const POST = route<{ id: string }>(async (request, { params }) => {
  const user = await requireUser();
  const { id } = await params;
  const { reason } = await parseBody(request, flagSchema);
  await listingCommands.flag(user, id, reason);
  return ok({ flagged: true }, 201);
});
