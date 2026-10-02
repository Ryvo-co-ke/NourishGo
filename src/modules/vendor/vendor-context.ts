import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { guardPage } from "@/modules/auth";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { ROUTES } from "@/shared/constants/endpoints";
import { vendorService } from "./vendor.service";

/** Signed-in vendor + their store, shared by every vendor page in one request. */
export const vendorContext = cache(async () => {
  const user = await guardPage(PERMISSIONS.viewOwnSales, ROUTES.vendor.login);
  const vendor = await vendorService.getForUser(user.id);
  if (!vendor) redirect(ROUTES.becomeVendor);
  return { user, vendor };
});
