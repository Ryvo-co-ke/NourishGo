import { notFound } from "next/navigation";
import { ImageManager } from "@/components/media/image-manager";
import { Card, PageHeader } from "@/components/ui/primitives";
import { ListingForm } from "@/components/vendor/listing-form";
import { listingQueries } from "@/modules/listing";
import { mediaService } from "@/modules/media";
import { vendorContext } from "@/modules/vendor/vendor-context";
import { toLocalInput } from "@/shared/utils";

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { vendor } = await vendorContext();
  const listing = await listingQueries.findById(id);
  if (!listing || listing.vendorId !== vendor.id) notFound();
  const images = await listingQueries.images(id);
  const uploadsEnabled = mediaService.isEnabled();

  return (
    <>
      <PageHeader title="Edit listing" description={listing.title} />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card className="p-6 sm:p-8">
          <ListingForm
            uploadsEnabled={uploadsEnabled}
            initial={{
              id: listing.id,
              title: listing.title,
              description: listing.description,
              category: listing.category,
              originalPrice: listing.originalPriceCents / 100,
              rescuePrice: listing.rescuePriceCents / 100,
              quantity: listing.quantityAvailable,
              pickupStart: toLocalInput(listing.pickupStart),
              pickupEnd: toLocalInput(listing.pickupEnd),
              dietaryTags: listing.dietaryTags,
              allergens: listing.allergens,
            }}
          />
        </Card>
        <Card className="h-fit p-6">
          <p className="mb-4 text-sm font-extrabold text-ink">Photos</p>
          <ImageManager listingId={listing.id} images={images} uploadsEnabled={uploadsEnabled} />
        </Card>
      </div>
    </>
  );
}
