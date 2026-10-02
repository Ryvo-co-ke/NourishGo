import { PageHeader } from "@/components/ui/primitives";
import { PickupVerifier } from "@/components/vendor/pickup-verifier";

export default function VendorScanPage() {
  return (
    <>
      <PageHeader title="Verify pickup" description="Confirm the customer's code to release their order." />
      <PickupVerifier />
    </>
  );
}
