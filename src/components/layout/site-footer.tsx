import Link from "next/link";
import { Logo } from "@/components/ui/primitives";
import { BRAND } from "@/shared/constants/branding";
import { ROUTES } from "@/shared/constants/endpoints";
import { LEGAL_NAV } from "@/shared/constants/legal";
import { PlatformCredit } from "./platform-credit";

const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: "Rescue",
    links: [
      ["Explore food", ROUTES.explore],
      ["Our impact", ROUTES.impact],
      ["My reservations", ROUTES.account],
    ],
  },
  {
    title: "Company",
    links: [
      ["About us", ROUTES.about],
      ["Contact", ROUTES.contact],
      ["Become a vendor", ROUTES.becomeVendor],
      ["Vendor login", ROUTES.vendor.login],
      ["Admin console", ROUTES.admin.login],
    ],
  },
  {
    title: "Legal",
    links: LEGAL_NAV.map((item) => [item.label, ROUTES.legal(item.slug)] as [string, string]),
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-brand-950 text-brand-100">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Logo inverted transparentMark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-200/80">{BRAND.description}</p>
          <p className="mt-4 text-sm text-brand-200/70">
            <a href={`mailto:${BRAND.supportEmail}`} className="font-semibold transition hover:text-white">{BRAND.supportEmail}</a>
          </p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-accent-400">{column.title}</p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm font-semibold text-brand-100/90 transition hover:text-white">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-5 text-xs text-brand-200/60 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <PlatformCredit
            className="max-w-xl"
            linkClassName="font-semibold text-brand-100 transition hover:text-white"
          />
          <nav aria-label="Legal links" className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {LEGAL_NAV.map((item, index) => (
              <span key={item.slug} className="inline-flex items-center gap-3">
                {index > 0 && <span aria-hidden="true">·</span>}
                <Link href={ROUTES.legal(item.slug)} className="transition hover:text-white">
                  {item.label}
                </Link>
              </span>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
