import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/ui/primitives";
import { authService, toSessionDTO } from "@/modules/auth";
import { ROUTES } from "@/shared/constants/endpoints";
import { UserMenu } from "./user-menu";

export const SITE_NAV_LINKS = [
  { label: "Explore food", href: ROUTES.explore },
  { label: "Our impact", href: ROUTES.impact },
  { label: "About", href: ROUTES.about },
];

export async function SiteHeader() {
  const user = await authService.currentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/85 backdrop-blur-xl">
      <div className="grid h-[68px] w-full grid-cols-[1fr_auto] items-center px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:px-8">
        <Link href={ROUTES.home} aria-label="Home" className="justify-self-start">
          <Logo className="gap-1" />
        </Link>
        <nav className="hidden items-center justify-center gap-1 lg:flex">
          {SITE_NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-full px-4 py-2 text-[13.5px] font-semibold text-stone-600 transition hover:bg-stone-50 hover:text-brand-700">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-self-end gap-2">
          <div className="hidden items-center gap-1 lg:flex">
            <Link href={ROUTES.becomeVendor} className="rounded-full px-4 py-2 text-[13.5px] font-semibold text-stone-600 transition hover:bg-stone-50 hover:text-ink">
              Sell surplus food
            </Link>
          </div>
          <Link href={ROUTES.explore} className="rounded-full border border-stone-200 px-3.5 py-2 text-[13px] font-semibold text-ink shadow-sm transition hover:bg-stone-50 lg:hidden">
            Explore
          </Link>
          <Suspense fallback={<span className="h-10 w-[76px] rounded-full border border-stone-200 bg-white" aria-hidden />}>
            <UserMenu user={user ? toSessionDTO(user) : null} links={SITE_NAV_LINKS} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
