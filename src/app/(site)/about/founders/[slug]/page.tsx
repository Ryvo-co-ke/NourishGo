import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FOUNDERS, FOUNDER_LIST } from "@/shared/constants/founders";
import { APP_NAME } from "@/shared/constants/branding";
import { ROUTES } from "@/shared/constants/endpoints";
import { pageMetadata } from "@/shared/seo/site";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return FOUNDER_LIST.map((founder) => ({ slug: founder.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const founder = FOUNDERS[slug];
  if (!founder) return { title: `Founder | ${APP_NAME}` };
  return pageMetadata({
    title: `${founder.name} · ${founder.role}`,
    description: `Meet ${founder.name}, ${founder.role} at ${APP_NAME}. ${founder.focus}.`,
    path: ROUTES.founder(slug),
  });
}

export default async function FounderPage({ params }: { params: Params }) {
  const { slug } = await params;
  const founder = FOUNDERS[slug];
  if (!founder) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <Link href={ROUTES.about} className="text-sm font-bold text-stone-500 transition hover:text-ink">← Back to About</Link>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-stone-100">
            <Image
              src={founder.image}
              alt={founder.imageAlt}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              priority
              className="object-cover"
            />
          </div>
          <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.22em] text-accent-600">{founder.focus}</p>
        </div>

        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{founder.name}</h1>
          <p className="mt-3 text-lg font-medium text-stone-500">{founder.role}</p>
          <div className="mt-8 space-y-5 text-base leading-8 text-stone-600">
            {founder.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <Link href={ROUTES.explore} className="mt-10 inline-block text-sm font-bold text-ink underline underline-offset-4 transition hover:decoration-brand-500">
            Explore {APP_NAME}
          </Link>
        </div>
      </div>
    </main>
  );
}
