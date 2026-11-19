import { z } from "zod";
import { requireUser } from "@/modules/auth";
import { searchPortal } from "@/modules/portal-search";
import { ok, route } from "@/shared/http/api";

const querySchema = z.string().trim().min(2).max(100);

export const dynamic = "force-dynamic";

export const GET = route(async (request) => {
  const query = querySchema.parse(request.nextUrl.searchParams.get("q") ?? "");
  const user = await requireUser();
  return ok(await searchPortal(user, query));
});
