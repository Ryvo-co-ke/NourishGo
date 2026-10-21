import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { impactService } from "@/modules/impact";
import { ASSETS } from "@/shared/constants/assets";
import { BRAND } from "@/shared/constants/branding";
import { FOUNDER_LIST } from "@/shared/constants/founders";
import { ROUTES } from "@/shared/constants/endpoints";
import { formatMoney, formatNumber } from "@/shared/utils";
import { pageMetadata } from "@/shared/seo/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "About NourishGo | Giving Surplus Food a Second Life",
  description: "NourishGo connects food businesses with people looking for good food at better prices — helping surplus reach a table instead of becoming waste. Built in Nairobi, Kenya.",
  path: ROUTES.about,
  absoluteTitle: true,
});

const VALUES = [
  { title: "Dignity", body: "Rescued food is sold, not donated. Vendors recover value and customers buy something good — nobody is asking for a favour." },
  { title: "Honesty", body: "Real prices, real photos, real pickup windows. A surprise bag can surprise you, but it should never disappoint you." },
  { title: "Safety", body: "Surplus is not second-rate. Every vendor is reviewed, every report is read, and standards are enforced." },
  { title: "Access", body: "Built for everyday Kenyan budgets and everyday phones — fast, light and clear." },
];

export default async function AboutPage() {
  const impact = await impactService.platform();

  return (
    <main className="mx-auto max-w-[1400px] space-y-20 px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-start lg:gap-16">
        <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">About {BRAND.name}</h1>
        <div className="max-w-3xl">
          <p className="text-xl font-bold leading-8 text-ink">A third of the food grown in Kenya never gets eaten.</p>
          <p className="mt-4 text-base leading-8 text-stone-600">
            Not because it has gone bad. Because the bakery closed, the buffet ended, the crate did not sell that morning.
            {" "}{BRAND.name} exists to give that food one more chance to reach a table.
          </p>
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-center lg:gap-16">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-stone-100">
          <Image src={ASSETS.aboutHero} alt="A Nairobi market stall at golden hour" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" priority />
        </div>
        <div className="space-y-4">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">The problem isn&apos;t scarcity</h2>
          <p className="text-[15px] leading-7 text-stone-600">
            At the end of every service there is food that is perfectly good and completely unsellable. A vendor can throw it away at a loss, or give it away and still carry the cost.
          </p>
          <p className="text-[15px] leading-7 text-stone-600">
            Meanwhile, a few streets away, someone is deciding what they can afford to eat tonight.
          </p>
          <p className="text-base font-bold leading-7 text-ink">The food and the need already exist. What was missing was a route between them.</p>
          <p className="text-[15px] leading-7 text-stone-600">
            {BRAND.name} is that route: vendors list surplus at a steep discount, customers reserve and pay in seconds, and collection happens with a simple pickup code.
          </p>
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-start lg:gap-16">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">What we do</h2>
          <p className="mt-6 text-[15px] leading-7 text-stone-600">
            We help kitchens, bakeries, hotels, supermarkets, farmers and food processors sell what they would otherwise bin — and help people eat well for less.
          </p>
          <ul className="mt-4 space-y-2">
            {[
              "Discover surplus meals, bread and produce near you, updated through the day",
              "Reserve and pay securely, then collect with a pickup code",
              "See exactly what you saved, and what was kept out of landfill",
              "Give vendors a verified, food-safe way to recover value at closing time",
            ].map((item) => (
              <li key={item} className="flex gap-2.5 text-[15px] leading-7 text-stone-600">
                <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[15px] leading-7 text-stone-600">
            We started in <strong className="font-bold text-ink">Nairobi</strong>, with a simple belief: good food deserves to be eaten.
          </p>
        </div>
        <div className="relative overflow-hidden rounded-3xl bg-stone-100">
          <Image src={ASSETS.aboutTeam} alt="Colleagues sorting rescued produce" width={900} height={600} className="h-full w-full object-cover" />
        </div>
      </section>

      <section className="border-t border-stone-200 pt-10">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">How we think</h2>
          <p className="mt-4 text-[15px] leading-7 text-stone-600">
            Food waste is usually framed as a moral failing. We think it is mostly a logistics problem with a very short deadline — so we build for speed, clarity and trust rather than guilt.
          </p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value) => (
            <div key={value.title} className="rounded-2xl border border-stone-200 p-5">
              <h3 className="text-sm font-extrabold text-ink">{value.title}</h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-stone-200 pt-10">
        <h2 className="text-2xl font-extrabold tracking-tight text-ink">Where we are so far</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            ["Meals rescued", formatNumber(impact.itemsRescued)],
            ["Food kept out of landfill", `${formatNumber(impact.foodSavedKg)} kg`],
            ["Saved by customers", formatMoney(impact.moneySavedCents)],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-3xl font-extrabold tracking-tight text-brand-700">{value}</p>
              <p className="mt-1 text-sm text-stone-500">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-stone-500">Live figures, counted from collected orders. <Link href={ROUTES.impact} className="font-bold text-brand-700 hover:underline">See the full impact page →</Link></p>
      </section>

      <section className="border-t border-stone-200 pt-10">
        <h2 className="text-3xl font-extrabold tracking-tight text-ink">Our founders</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FOUNDER_LIST.map((founder) => (
            <div key={founder.slug} className="group space-y-4">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-stone-100">
                <Link href={ROUTES.founder(founder.slug)} className="relative block h-full">
                  <Image
                    src={founder.image}
                    alt={founder.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    priority={founder.slug === FOUNDER_LIST[0]?.slug}
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                </Link>
              </div>
              <div>
                <Link
                  href={ROUTES.founder(founder.slug)}
                  className="text-base font-semibold text-ink underline underline-offset-4 decoration-transparent transition hover:decoration-brand-500"
                >
                  {founder.name}
                </Link>
              <p className="text-sm text-stone-500">{founder.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
