import Link from "next/link";
import type { Metadata } from "next";
import { BRAND } from "@/shared/constants/branding";
import { ROUTES } from "@/shared/constants/endpoints";
import { LEGAL_DOCUMENTS, LEGAL_NAV, type LegalDocument } from "@/shared/constants/legal";
import { pageMetadata } from "@/shared/seo/site";

type LegalSlug = LegalDocument["slug"];

export function legalDocumentMetadata(slug: LegalSlug): Metadata {
  const document = LEGAL_DOCUMENTS[slug];
  const foodSafety = slug === "food-safety";
  return pageMetadata({
    title: foodSafety ? "Food Safety Standards | NourishGo Kenya" : document.title,
    description: foodSafety
      ? "See the food-safety standards NourishGo vendors must follow, from valid approvals and safe storage to pickup windows, allergen information and customer reporting."
      : document.summary,
    path: ROUTES.legal(slug),
    noIndex: !foodSafety,
    absoluteTitle: foodSafety,
  });
}

export function LegalDocumentPage({ slug }: { slug: LegalSlug }) {
  const document = LEGAL_DOCUMENTS[slug];

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-700">
          Last updated: {document.updated}
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {document.title}
        </h1>
        <div className="mt-4 max-w-3xl space-y-4 text-base leading-8 text-stone-700">
          <p>{document.summary}</p>
        </div>

        <nav aria-label="Legal pages" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-y border-stone-200 py-4">
          {LEGAL_NAV.map((item) => (
            <Link
              key={item.slug}
              href={ROUTES.legal(item.slug)}
              aria-current={item.slug === slug ? "page" : undefined}
              className={`text-sm font-semibold underline underline-offset-4 transition ${
                item.slug === slug ? "text-brand-700 decoration-brand-400" : "text-stone-500 decoration-transparent hover:text-ink hover:decoration-stone-400"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <article className="mt-10 max-w-5xl space-y-12">
          {document.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-xl font-semibold tracking-tight text-ink">{section.heading}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="text-base leading-8 text-stone-700">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc space-y-2 pl-6 text-base leading-8 text-stone-700 marker:text-brand-600">
                  {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
            </section>
          ))}
        </article>

        <p className="mt-12 border-t border-stone-200 pt-6 text-sm leading-6 text-stone-500">
          Questions about this policy? Contact us at{" "}
          <a className="font-semibold text-ink underline underline-offset-4" href={`mailto:${BRAND.supportEmail}`}>
            {BRAND.supportEmail}
          </a>
          .
        </p>
        <p className="mt-3 text-xs leading-5 text-stone-400">
          This document is provided for transparency and is not legal advice. {BRAND.name} should have it reviewed by a qualified Kenyan advocate before commercial launch.
        </p>
      </div>
    </main>
  );
}
