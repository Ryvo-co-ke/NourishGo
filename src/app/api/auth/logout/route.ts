import { ok, route } from "@/shared/http/api";
import { authService } from "@/modules/auth";

export const POST = route(async () => {
  await authService.logout();
  return ok({ loggedOut: true });
});
