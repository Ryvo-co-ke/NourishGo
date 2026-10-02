import { z } from "zod";
import { ok, parseBody, route } from "@/shared/http/api";
import { requireUser } from "@/modules/auth";
import { listingCommands } from "@/modules/listing";

export const POST = route(async (request) => {
  const user = await requireUser();
  const { listingId } = await parseBody(request, z.object({ listingId: z.string().uuid() }));
  return ok({ active: await listingCommands.toggleFavorite(user, listingId) });
});
