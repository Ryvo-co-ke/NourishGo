import type { Metadata } from "next";
import { CheckCircle2, HandHeart } from "lucide-react";
import { DonorApplicationForm } from "@/components/donor/donor-application-form";
import { ROUTES } from "@/shared/constants/endpoints";
import { pageMetadata } from "@/shared/seo/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMetadata({
  title: "Become a NourishGo Donor",
  description: "Support NourishGo's work to make good food accessible and reduce food waste. Share how you would like to contribute.",
  path: ROUTES.becomeDonor,
});

const BENEFITS = [
  "Help good food reach more people in the community.",
  "Tell us what kind of support you can offer.",
  "Our team will follow up to discuss the next steps.",
];

export default function BecomeDonorPage() {
  return (
    <main className="grid min-h-[calc(100vh-68px)] bg-cream lg:grid-cols-[1.15fr_0.85fr]">
      <section className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-xl">
          <header className="mb-7">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-700">Donor request</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Help NourishGo make a difference.</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-stone-600">
              Share how you would like to support our work. Our team will review your request and get in touch.
            </p>
          </header>
          <section>
            <h2 className="mb-5 text-lg font-semibold text-ink">Tell us how you can help</h2>
            <DonorApplicationForm />
          </section>
        </div>
      </section>
      <aside className="relative hidden flex-col justify-center overflow-hidden bg-cream px-12 py-16 lg:flex xl:px-16">
        <div className="relative z-10 mx-auto w-full max-w-sm">
          <HandHeart className="h-10 w-10 text-brand-600" aria-hidden="true" />
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-ink">Every contribution helps.</h2>
          <p className="mt-4 text-sm leading-6 text-stone-600">
            Donors help NourishGo build a more connected and food-conscious community.
          </p>
          <ul className="mt-8 space-y-5">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3 text-sm font-semibold leading-6 text-stone-700">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="absolute -right-16 top-16 h-56 w-56 rounded-full border border-brand-500/15" aria-hidden="true" />
        <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full border border-stone-300/60" aria-hidden="true" />
      </aside>
    </main>
  );
}
