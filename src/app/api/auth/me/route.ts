import { ok, route } from "@/shared/http/api";
import { authService, toSessionDTO } from "@/modules/auth";

export const dynamic = "force-dynamic";

export const GET = route(async () => {
  const user = await authService.currentUser();
  return ok(user ? toSessionDTO(user) : null);
});
