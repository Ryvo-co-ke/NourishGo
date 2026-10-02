import { ok, parseBody, route } from "@/shared/http/api";
import { requirePermission } from "@/modules/auth";
import { adminService, userStatusSchema } from "@/modules/admin";
import { PERMISSIONS } from "@/shared/constants/permissions";

export const PATCH = route<{ id: string }>(async (request, { params }) => {
  const admin = await requirePermission(PERMISSIONS.manageUsers);
  const { id } = await params;
  const { status } = await parseBody(request, userStatusSchema);
  await adminService.setUserStatus(admin, id, status);
  return ok({ done: true });
});
