"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CalendarRange,
  ClipboardList,
  ExternalLink,
  Flag,
  HandHeart,
  LayoutDashboard,
  ListChecks,
  LogOut,
  PlusCircle,
  ScanLine,
  ScrollText,
  Settings,
  ShieldCheck,
  Store,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/ui/primitives";
import type { NavIcon, NavSection } from "@/shared/constants/navigation";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";
import { cn, initials } from "@/shared/utils";
import { PlatformCredit } from "@/components/layout/platform-credit";

const ICONS: Record<NavIcon, LucideIcon> = {
  dashboard: LayoutDashboard,
  listings: ListChecks,
  plus: PlusCircle,
  orders: ClipboardList,
  scan: ScanLine,
  store: Store,
  vendors: Store,
  donors: HandHeart,
  shield: ShieldCheck,
  flag: Flag,
  calendar: CalendarRange,
  wallet: Wallet,
  users: Users,
  audit: ScrollText,
  settings: Settings,
};

export interface ShellUser {
  name: string;
  email: string;
  roleLabel: string;
  avatarUrl?: string | null;
}

function useActive() {
  const pathname = usePathname();
  return (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(href + "/"));
}

/** The single sidebar used by every role. What it shows is decided by permissions upstream. */
export function Sidebar({ sections, user, loginHref }: { sections: NavSection[]; user: ShellUser; loginHref: string }) {
  const isActive = useActive();
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    await apiRequest(API.auth.logout, "POST").catch(() => null);
    window.location.href = loginHref;
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] flex-col border-r border-brand-900 bg-brand-950 text-brand-100 lg:flex">
      <div className="flex h-[68px] items-center border-b border-white/10 px-5">
        <Link href={ROUTES.home}><Logo inverted transparentMark /></Link>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {sections.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-widest text-brand-300/60">{section.title}</p>
            {section.items.map(({ label, href, icon, exact }) => {
              const Icon = ICONS[icon];
              const active = isActive(href, exact);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-bold transition-all",
                    active ? "bg-brand-500 text-white shadow-pill" : "text-brand-100/80 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <Icon className={cn("h-[18px] w-[18px] transition", active ? "text-accent-300" : "text-brand-300/70 group-hover:text-accent-400")} />
                  {label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="space-y-4 border-t border-white/10 px-3 py-4">
        <Link href={ROUTES.home} target="_blank" className="flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] font-bold text-brand-200/70 transition hover:bg-white/5 hover:text-white">
          <ExternalLink className="h-3.5 w-3.5" /> Open marketplace
        </Link>
        <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
          <span className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-accent-500 text-[13px] font-extrabold text-white">
            {user.avatarUrl
              ? <Image src={user.avatarUrl} alt="" fill sizes="36px" className="object-cover" />
              : initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-extrabold text-white">{user.name}</p>
            <p className="truncate text-[11px] text-brand-300/70">{user.roleLabel}</p>
          </div>
          <button onClick={logout} disabled={busy} className="grid h-8 w-8 place-items-center rounded-xl text-brand-200/70 transition hover:bg-white/10 hover:text-accent-400 disabled:opacity-50" aria-label="Log out" title="Log out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <footer className="px-3">
          <PlatformCredit
            className="text-[10px] leading-relaxed tracking-wide text-brand-300/50"
            linkClassName="font-semibold text-brand-200/70 transition hover:text-accent-400"
          />
        </footer>
      </div>
    </aside>
  );
}
