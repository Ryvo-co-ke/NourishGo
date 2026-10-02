import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { listingCommands, listingInputSchema, listingQueries, searchParamsSchema } from "@/modules/listing";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const dynamic = "force-dynamic";

export const GET = route(async (request) => {
  const params = searchParamsSchema.parse(Object.fromEntries(request.nextUrl.searchParams));
  return ok(await listingQueries.explore(params));
});

export const POST = route(async (request) => {
  const user = await requirePermission(PERMISSIONS.manageOwnListings);
  const listing = await listingCommands.create(user, await parseBody(request, listingInputSchema));
  return ok(listing, 201);
});
