import Image from "next/image";
import { Card, PageHeader } from "@/components/ui/primitives";
import { BusinessForm } from "@/components/vendor/business-form";
import { mediaService } from "@/modules/media";
import { vendorContext } from "@/modules/vendor/vendor-context";

export default async function VendorProfilePage() {
  const { vendor } = await vendorContext();
  return (
    <>
      <PageHeader title="Store profile" description="This is what customers see on every listing." />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card className="p-6 sm:p-8">
          <BusinessForm
            mode="edit"
            uploadsEnabled={mediaService.isEnabled()}
            initial={{
              businessName: vendor.businessName,
              businessType: vendor.businessType,
              description: vendor.description,
              address: vendor.address,
              neighborhood: vendor.neighborhood,
              city: vendor.city,
              phone: vendor.phone ?? "",
              licenseNumber: vendor.licenseNumber ?? "",
              coverUrl: vendor.coverUrl ?? "",
              coverPublicId: vendor.coverPublicId ?? "",
            }}
          />
        </Card>
        <Card className="h-fit overflow-hidden p-0">
          {vendor.coverUrl ? (
            <div className="relative h-48 bg-sand">
              <Image src={vendor.coverUrl} alt={`${vendor.businessName} cover`} fill sizes="(min-width: 1280px) 35vw, 100vw" className="object-cover" />
            </div>
          ) : (
            <div className="grid h-48 place-items-center bg-brand-50 text-sm font-semibold text-brand-800">Your store cover photo</div>
          )}
          <div className="space-y-4 p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-stone-500">Customer preview</p>
              <h2 className="mt-1 text-xl font-extrabold text-ink">{vendor.businessName}</h2>
              <p className="mt-1 text-sm text-stone-500">{[vendor.neighborhood, vendor.city].filter(Boolean).join(", ")}</p>
            </div>
            {vendor.description && <p className="border-t border-stone-100 pt-4 text-sm leading-6 text-stone-600">{vendor.description}</p>}
            <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm leading-5 text-brand-800">
              Keep your address and contact details current so customers can find you and collect their orders smoothly.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
