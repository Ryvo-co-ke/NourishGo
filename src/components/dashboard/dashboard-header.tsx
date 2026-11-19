"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, ExternalLink, LogOut, Menu, Search, X } from "lucide-react";
import { Logo } from "@/components/ui/primitives";
import { PlatformCredit } from "@/components/layout/platform-credit";
import type { NavSection } from "@/shared/constants/navigation";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";
import { cn, initials } from "@/shared/utils";

interface PortalSearchResult {
  kind: string;
  title: string;
  detail: string;
  href: string;
}

export function DashboardHeader({
  user,
  sections,
  accountHref,
  loginHref,
}: {
  user: { name: string; email: string; roleLabel: string; avatarUrl?: string | null };
  sections: NavSection[];
  accountHref: string;
  loginHref: string;
}) {
  const [open, setOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [results, setResults] = useState<PortalSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const pathname = usePathname();
  const pageResults = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return [];
    return sections
      .flatMap((section) => section.items.map((item) => ({ ...item, section: section.title })))
      .filter((item) => `${item.label} ${item.href} ${item.section}`.toLocaleLowerCase().includes(query))
      .slice(0, 4);
  }, [search, sections]);

  useEffect(() => {
    const query = search.trim();
    if (query.length < 2) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setSearching(true);
      setSearchError("");
      try {
        const response = await fetch(`${API.portalSearch}?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        const payload = await response.json() as {
          data?: PortalSearchResult[];
          error?: { message?: string };
        };
        if (!response.ok) throw new Error(payload.error?.message ?? "Search could not be completed.");
        if (!Array.isArray(payload.data)) throw new Error("Search returned an invalid response.");
        setResults(payload.data);
      } catch (error) {
        if (!controller.signal.aborted) {
          setResults([]);
          setSearchError(error instanceof Error ? error.message : "Search could not be completed.");
        }
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [search]);

  const logout = async () => {
    setBusy(true);
    await apiRequest(API.auth.logout, "POST").catch(() => null);
    window.location.href = loginHref;
  };

  return (
    <header
      className="sticky top-0 z-40 border-b border-stone-100 bg-white/95 backdrop-blur-sm"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setMobileNavOpen(false);
          setOpen(false);
          setSearchOpen(false);
        }
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-3 px-4 py-3 sm:px-6 lg:h-[68px] lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-y-0 lg:px-8 lg:py-0">
        <div className="flex min-w-0 items-center gap-2">
          <Link href={ROUTES.home} aria-label="NourishGo home" className="lg:hidden">
            <Logo transparentMark />
          </Link>
          <div className="hidden shrink-0 lg:block">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-600">NourishGo portal</p>
            <h1 className="text-sm font-extrabold text-ink">{user.roleLabel}</h1>
          </div>
          <span className="hidden rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-extrabold text-brand-700 sm:inline-flex lg:hidden">
            {user.roleLabel}
          </span>
        </div>

        <div className="relative col-span-3 row-start-2 mx-auto min-w-0 w-full max-w-none lg:col-span-1 lg:row-start-auto lg:max-w-[400px]">
          <label className="flex h-10 items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 text-stone-400 transition focus-within:border-brand-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-100">
            <Search className="h-4 w-4 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setResults([]);
                setSearchError("");
                setSearching(false);
              }}
              onFocus={() => {
                setSearchOpen(true);
                setMobileNavOpen(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setSearch("");
                  setSearchOpen(false);
                }
              }}
              aria-label="Search portal records and pages"
              placeholder="Search listings, vendors, orders..."
              className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none placeholder:text-stone-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="shrink-0 text-xs font-bold text-stone-400 hover:text-ink"
              >
                Clear
              </button>
            )}
          </label>
          {searchOpen && search.trim() && (
            <div aria-live="polite" className="absolute left-0 right-0 top-full z-40 mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-stone-100 bg-white p-1.5 shadow-lg">
              {pageResults.length > 0 && (
                <div className="border-b border-stone-100 pb-1">
                  <p className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-stone-400">Pages</p>
                  {pageResults.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => {
                        setSearch("");
                        setSearchOpen(false);
                      }}
                      className="block rounded-lg px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <span className="block">{item.label}</span>
                      <span className="block text-[10px] font-medium text-stone-400">{item.section}</span>
                    </Link>
                  ))}
                </div>
              )}
              {results.length > 0 && (
                <div className="pt-1">
                  <p className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-stone-400">Portal records</p>
                  {results.map((item, index) => (
                    <Link
                      key={`${item.kind}-${item.title}-${index}`}
                      href={item.href}
                      onClick={() => {
                        setSearch("");
                        setSearchOpen(false);
                      }}
                      className="block rounded-lg px-3 py-2 hover:bg-brand-50"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-stone-700">{item.title}</span>
                        <span className="shrink-0 text-[10px] font-bold text-brand-700">{item.kind}</span>
                      </span>
                      <span className="block truncate text-[11px] text-stone-400">{item.detail}</span>
                    </Link>
                  ))}
                </div>
              )}
              {searching && <p className="px-3 py-2 text-sm text-stone-500">Searching portal records…</p>}
              {searchError && <p role="alert" className="px-3 py-2 text-sm text-red-600">{searchError}</p>}
              {!searching && !searchError && search.trim().length >= 2 && pageResults.length === 0 && results.length === 0 && (
                <p className="px-3 py-2 text-sm text-stone-500">No matching portal records or pages.</p>
              )}
              {search.trim().length < 2 && <p className="px-3 py-2 text-sm text-stone-500">Type at least 2 characters to search.</p>}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="w-full px-3 py-1.5 text-left text-[11px] font-semibold text-stone-400 hover:text-stone-600"
              >
                Close
              </button>
            </div>
          )}
        </div>

        <div className="relative justify-self-end">
          <button
            type="button"
            aria-expanded={open}
            aria-haspopup="menu"
            onClick={() => {
              setOpen((value) => !value);
              setMobileNavOpen(false);
              setSearchOpen(false);
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-2.5 py-1.5 text-left shadow-sm transition hover:bg-stone-50",
              open && "bg-stone-50",
            )}
          >
            <span className="relative grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-600 text-xs font-extrabold text-white">
              {user.avatarUrl
                ? <Image src={user.avatarUrl} alt="" fill sizes="32px" className="object-cover" />
                : initials(user.name)}
            </span>
            <span className="hidden min-w-0 lg:block">
              <span className="block max-w-44 truncate text-xs font-extrabold text-ink">{user.name}</span>
              <span className="block max-w-44 truncate text-[10px] text-stone-500">{user.email}</span>
            </span>
            <ChevronDown className="h-4 w-4 text-stone-400" />
          </button>

          {open && (
            <div role="menu" className="absolute right-0 mt-2 w-52 rounded-xl border border-stone-100 bg-white p-1.5 shadow-lg">
              <div className="border-b border-stone-100 px-3 py-2 sm:hidden">
                <p className="truncate text-xs font-extrabold text-ink">{user.name}</p>
                <p className="truncate text-[10px] text-stone-500">{user.email}</p>
              </div>
              <Link
                href={accountHref}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-bold text-stone-600 transition hover:bg-stone-50 hover:text-brand-700"
              >
                Account
              </Link>
              <button
                type="button"
                role="menuitem"
                disabled={busy}
                onClick={logout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-bold text-stone-600 transition hover:bg-stone-50 hover:text-red-600 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setMobileNavOpen((value) => !value);
            setOpen(false);
            setSearchOpen(false);
          }}
          aria-label={mobileNavOpen ? "Close portal navigation" : "Open portal navigation"}
          aria-expanded={mobileNavOpen}
          aria-controls="mobile-portal-navigation"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 shadow-sm transition hover:bg-stone-50 lg:hidden"
        >
          {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {mobileNavOpen && (
        <div id="mobile-portal-navigation" className="absolute inset-x-0 top-full border-b border-stone-200 bg-white shadow-lg lg:hidden">
          <nav aria-label="Portal navigation" className="max-h-[calc(100dvh-8rem)] space-y-5 overflow-y-auto px-4 py-4 sm:px-6">
            {sections.map((section) => (
              <div key={section.title}>
                <p className="px-3 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-stone-400">{section.title}</p>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileNavOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center rounded-xl px-3 text-sm font-bold transition",
                          active ? "bg-brand-50 text-brand-700" : "text-stone-600 hover:bg-stone-50 hover:text-ink",
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
            <Link
              href={ROUTES.home}
              target="_blank"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-11 items-center gap-2 rounded-xl border-t border-stone-100 px-3 pt-2 text-sm font-bold text-brand-700"
            >
              <ExternalLink className="h-4 w-4" />
              Open marketplace
            </Link>
            <div className="border-t border-stone-100 px-3 pt-3">
              <PlatformCredit
                className="text-[10px] leading-relaxed text-stone-400"
                linkClassName="font-semibold text-brand-700"
              />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
