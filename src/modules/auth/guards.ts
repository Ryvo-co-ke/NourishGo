import "server-only";
import { redirect } from "next/navigation";
import type { Permission } from "@/shared/constants/permissions";
import { ROUTES } from "@/shared/constants/endpoints";
import { Errors } from "@/shared/errors";
import { authService } from "./auth.service";
import type { CurrentUser } from "./contracts";

/** API guard: throws, the route wrapper turns it into 401/403. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await authService.currentUser();
  if (!user) throw Errors.unauthenticated();
  return user;
}

export async function requirePermission(permission: Permission): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.permissions.has(permission)) throw Errors.forbidden();
  return user;
}

/** Page guard: redirects instead of throwing. */
export async function guardPage(permission: Permission, loginHref: string = ROUTES.login): Promise<CurrentUser> {
  const user = await authService.currentUser();
  if (!user) redirect(loginHref);
  if (!user.permissions.has(permission)) redirect(ROUTES.home);
  return user;
}
