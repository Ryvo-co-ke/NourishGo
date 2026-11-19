import Link from "next/link";
import type { Metadata } from "next";
import { Clock3, LifeBuoy, MapPin, ShieldCheck, Store } from "lucide-react";
import { buttonClass } from "@/components/ui/primitives";
import { BRAND } from "@/shared/constants/branding";
import { ROUTES } from "@/shared/constants/endpoints";
import { pageMetadata } from "@/shared/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact NourishGo | Food Rescue in Kenya",
  description: "Contact NourishGo for customer support, vendor enquiries, partnerships or food-safety questions. We are based in Nairobi, Kenya.",
  path: ROUTES.contact,
  absoluteTitle: true,
});

const CONTACTS = [
  {
    Icon: LifeBuoy,
    title: "Customer support",
    description: "For help with an order or your account, include your pickup code if you have one.",
    email: BRAND.supportEmail,
  },
  {
    Icon: Store,
    title: "Vendor enquiries",
    description: "Questions about joining NourishGo, your listings, pickups or your vendor account.",
    email: "vendors@nourishgo.co.ke",
  },
  {
    Icon: ShieldCheck,
    title: "Food safety & privacy",
    description: "Tell us about a food-safety concern or make a request about your personal data.",
    email: BRAND.supportEmail,
  },
];

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-[1400px] space-y-20 px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-start lg:gap-16">
        <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">Contact NourishGo</h1>
        <p className="max-w-3xl text-base leading-7 text-stone-700 sm:text-lg sm:leading-8">
          For general enquiries, order support, partnerships or information about {BRAND.name}, get in touch with our team at{" "}
          <a
            href={`mailto:${BRAND.supportEmail}`}
            className="font-semibold text-ink underline decoration-stone-300 underline-offset-4 transition hover:decoration-ink"
          >
            {BRAND.supportEmail}
          </a>
          . We&apos;re based in {BRAND.base}.
        </p>
      </section>

      <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-center lg:gap-16">
        <div className="relative flex aspect-square flex-col justify-between overflow-hidden rounded-3xl bg-brand-50 p-8 sm:p-10">
          <div aria-hidden className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-brand-100/80" />
          <div aria-hidden className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-accent-100/70" />
          <div className="relative grid h-14 w-14 place-items-center rounded-2xl bg-white text-brand-700 shadow-sm">
            <MapPin className="h-6 w-6" />
          </div>
          <div className="relative max-w-sm">
            <p className="text-sm font-semibold text-brand-700">Good food. Better connections.</p>
            <p className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
              We&apos;re here to help food find its way.
            </p>
            <p className="mt-4 text-sm leading-6 text-stone-600">{BRAND.base}</p>
          </div>
        </div>

        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-ink">Kenya</h2>
          <div className="mt-8 grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {CONTACTS.map(({ Icon, title, description, email }) => (
              <div key={title}>
                <div className="flex items-center gap-2 text-sm font-medium text-stone-700">
                  <Icon className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  <h3>{title}</h3>
                </div>
                <p className="mt-2 text-sm leading-6 text-stone-500">{description}</p>
                <a
                  href={`mailto:${email}`}
                  className="mt-2 inline-block text-sm font-semibold text-ink underline decoration-stone-300 underline-offset-4 transition hover:decoration-ink"
                >
                  {email}
                </a>
              </div>
            ))}
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-stone-700">
                <Clock3 className="h-4 w-4 text-brand-700" aria-hidden="true" />
                <h3>When we&apos;re available</h3>
              </div>
              <p className="mt-2 text-sm leading-6 text-stone-500">
                Monday–Friday, 8:30am–5:30pm EAT. We aim to reply within one working day.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-5 border-t border-stone-200 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-ink">Need to report a food-safety concern?</h2>
          <p className="mt-1 text-sm leading-6 text-stone-600">
            Please stop eating the item and contact us with your pickup code and any details that can help us investigate.
          </p>
        </div>
        <Link href={ROUTES.foodSafety} className={buttonClass("outline", "md")}>
          Food-safety standards
        </Link>
      </section>
    </main>
  );
}
