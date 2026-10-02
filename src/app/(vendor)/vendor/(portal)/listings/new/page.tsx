import { Card, PageHeader } from "@/components/ui/primitives";
import { ListingForm } from "@/components/vendor/listing-form";
import { mediaService } from "@/modules/media";

export default function NewListingPage() {
  return (
    <>
      <PageHeader title="New rescue listing" description="Customers see it instantly. Price at least 30% below the original." />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card className="p-6 sm:p-8">
          <ListingForm uploadsEnabled={mediaService.isEnabled()} />
        </Card>
        <Card className="h-fit p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-500">A great rescue listing</p>
          <h2 className="mt-2 text-xl font-extrabold text-ink">Help good food find a home</h2>
          <div className="mt-5 space-y-4">
            {[
              ["Set a clear title", "Say what customers can expect, such as a pastry bag or a lunch bowl."],
              ["Add a tempting photo", "Bright, recent photos help customers understand what they are rescuing."],
              ["Price it fairly", "Offer at least 30% off the original price and set a realistic quantity."],
              ["Make pickup easy", "Choose a collection window that gives customers time to arrive."],
            ].map(([title, description], index) => (
              <div key={title} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-extrabold text-brand-800">{index + 1}</span>
                <div>
                  <p className="text-sm font-bold text-ink">{title}</p>
                  <p className="mt-1 text-sm leading-5 text-stone-500">{description}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 rounded-xl bg-stone-50 px-4 py-3 text-xs leading-5 text-stone-600">
            Review your quantity and collection times before publishing. Customers can reserve while a listing is live.
          </p>
        </Card>
      </div>
    </>
  );
}
