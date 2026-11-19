"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { LayoutDashboard, LifeBuoy, LogOut, Menu, Receipt, UserRound } from "lucide-react";
import { UserAuthModal, type UserAuthMode } from "@/components/auth/user-auth-modal";
import type { SessionUserDTO } from "@/modules/auth/contracts";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";
import { initials } from "@/shared/utils";

type SiteLink = { label: string; href: string };

export function UserMenu({ user, links }: { user: SessionUserDTO | null; links: SiteLink[] }) {
  const [open, setOpen] = useState(false);
  const [selectedAuthMode, setSelectedAuthMode] = useState<UserAuthMode | null>(null);
  const [dismissedQueryAuth, setDismissedQueryAuth] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedMode = searchParams.get("auth");
  const queryAuthMode: UserAuthMode | null =
    requestedMode === "login" || requestedMode === "register" ? requestedMode : null;
  const authMode = selectedAuthMode ?? (dismissedQueryAuth ? null : queryAuthMode);
  const authNext = searchParams.get("next") ?? undefined;

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const close = () => setOpen(false);
  const closeAuth = () => {
    setSelectedAuthMode(null);
    setDismissedQueryAuth(true);
    if (!queryAuthMode) return;
    const cleaned = new URLSearchParams(searchParams.toString());
    cleaned.delete("auth");
    const query = cleaned.toString();
    window.history.replaceState(window.history.state, "", query ? `${pathname}?${query}` : pathname);
  };
  const openAuth = (mode: UserAuthMode) => {
    close();
    setDismissedQueryAuth(false);
    setSelectedAuthMode(mode);
  };
  const item = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 hover:text-brand-700";

  const logout = async () => {
    await apiRequest(API.auth.logout, "POST");
    window.location.href = ROUTES.home;
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 items-center justify-center gap-2.5 rounded-full border border-stone-200 bg-white py-1 pl-3.5 pr-1.5 text-sm font-semibold text-ink shadow-sm transition hover:border-stone-300 hover:shadow-md"
        aria-label={open ? "Close account menu" : "Open account menu"}
        aria-expanded={open}
        aria-controls="site-account-menu"
      >
        <Menu className="h-4 w-4 text-stone-600" />
        <span className="relative grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-ink text-[10px] font-bold uppercase tracking-wide text-white">
          {user?.avatarUrl ? <Image src={user.avatarUrl} alt="" fill sizes="28px" className="object-cover" /> : user ? initials(user.name) : "me"}
        </span>
      </button>
      {open && (
        <nav id="site-account-menu" className="absolute right-0 top-[calc(100%+8px)] z-50 w-72 origin-top-right animate-pop rounded-2xl border border-stone-200/80 bg-white p-2 shadow-pop">
          {user && (
            <div className="border-b border-stone-100 px-3 pb-2.5 pt-1.5">
              <p className="truncate text-sm font-extrabold text-ink">{user.name}</p>
              <p className="truncate text-xs text-stone-500">{user.email}</p>
            </div>
          )}
          <div className="py-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={close} className={item}>
                {link.label}
              </Link>
            ))}
            <Link href={ROUTES.contact} onClick={close} className={item}>
              <LifeBuoy className="h-4 w-4 text-stone-400" />
              Get help
            </Link>
            <div className="my-1 border-t border-stone-100" />
          </div>
          <div className="my-1 border-t border-stone-100" />
          {user ? (
            <div className="pt-1">
              {user.role !== "consumer" && (
                <Link href={user.homeHref} onClick={close} className={item}>
                  <LayoutDashboard className="h-4 w-4 text-stone-400" />
                  {user.role === "admin" ? "Admin console" : "Vendor dashboard"}
                </Link>
              )}
              <Link href={ROUTES.account} onClick={close} className={item}>
                <Receipt className="h-4 w-4 text-stone-400" />
                My reservations
              </Link>
              <Link href={ROUTES.account} onClick={close} className={item}>
                <UserRound className="h-4 w-4 text-stone-400" />
                My account
              </Link>
              <div className="my-1 border-t border-stone-100" />
              <button type="button" onClick={logout} className={`${item} w-full text-red-600 hover:bg-red-50 hover:text-red-700`}>
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 p-1">
              <button type="button" onClick={() => openAuth("login")} className="rounded-xl px-3 py-2.5 text-center text-sm font-bold text-stone-700 transition hover:bg-stone-50">
                Log in
              </button>
              <button type="button" onClick={() => openAuth("register")} className="rounded-xl bg-ink px-3 py-2.5 text-center text-sm font-bold text-white transition hover:bg-stone-800">
                Sign up
              </button>
            </div>
          )}
        </nav>
      )}
      <UserAuthModal
        mode={authMode}
        next={authNext}
        onClose={closeAuth}
        onChangeMode={(mode) => {
          setDismissedQueryAuth(false);
          setSelectedAuthMode(mode);
        }}
      />
    </div>
  );
}
