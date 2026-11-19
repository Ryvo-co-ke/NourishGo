import { AccountDetails } from "@/components/dashboard/account-details";
import { ROUTES } from "@/shared/constants/endpoints";
import { vendorContext } from "@/modules/vendor/vendor-context";

export default async function VendorAccountPage() {
  const { user, vendor } = await vendorContext();
  return <AccountDetails user={user} storeName={vendor.businessName} storeHref={ROUTES.vendor.profile} />;
}
