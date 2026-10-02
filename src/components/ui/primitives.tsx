import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/shared/utils";
import { ASSETS } from "@/shared/constants/assets";
import { APP_NAME } from "@/shared/constants/branding";

export function Logo({ className, inverted = false, transparentMark = false }: { className?: string; inverted?: boolean; transparentMark?: boolean }) {
  const word = APP_NAME.replace(/go$/i, "");
  return (
    <span className={cn("group inline-flex items-center gap-2", className)}>
      <span className="relative h-9 w-8 transition-transform duration-300 group-hover:-rotate-6">
        <Image src={transparentMark ? ASSETS.logoMark : ASSETS.logo} alt={`${APP_NAME} logo`} fill sizes="32px" className="object-contain" priority />
      </span>
      <span className="leading-none">
        <span className={cn("text-[19px] font-extrabold tracking-tight", inverted ? "text-white" : "text-brand-700")}>
          {word.toLowerCase()}
        </span>
        <span className="text-[19px] font-extrabold tracking-tight text-accent-500">go</span>
      </span>
    </span>
  );
}

export type Tone = "brand" | "accent" | "ink" | "white" | "green" | "amber" | "red" | "stone" | "blue";

const TONES: Record<Tone, string> = {
  brand: "bg-brand-600 text-white",
  accent: "bg-accent-500 text-white",
  ink: "bg-ink text-white",
  white: "bg-white/95 text-ink shadow-pill ring-1 ring-black/5",
  green: "bg-brand-50 text-brand-700 ring-1 ring-brand-100",
  amber: "bg-accent-50 text-accent-700 ring-1 ring-accent-100",
  red: "bg-red-50 text-red-700 ring-1 ring-red-100",
  stone: "bg-stone-100 text-stone-600 ring-1 ring-stone-200",
  blue: "bg-sky-50 text-sky-700 ring-1 ring-sky-100",
};

export function Badge({ tone = "white", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold", TONES[tone], className)}>
      {children}
    </span>
  );
}

/** One mapping from any lifecycle status to a colour, reused by every table. */
const STATUS_TONE: Record<string, Tone> = {
  active: "green",
  approved: "green",
  confirmed: "green",
  success: "green",
  collected: "brand",
  resolved: "brand",
  pending: "amber",
  pending_payment: "amber",
  initialized: "amber",
  open: "amber",
  paused: "stone",
  sold_out: "stone",
  expired: "stone",
  dismissed: "stone",
  cancelled: "red",
  rejected: "red",
  suspended: "red",
  removed: "red",
  failed: "red",
  refunded: "blue",
};

export function StatusPill({ status }: { status: string }) {
  return <Badge tone={STATUS_TONE[status] ?? "stone"}>{status.replace(/_/g, " ")}</Badge>;
}

export function SectionHeading({ title, href, action = "See all", eyebrow }: { title: string; href?: string; action?: string; eyebrow?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.22em] text-accent-600">{eyebrow}</p>}
        <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-ink">
          {action}
          <span className="grid h-6 w-6 place-items-center rounded-full bg-stone-100 transition group-hover:bg-brand-100 group-hover:text-brand-700">
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.5} />
          </span>
        </Link>
      )}
    </div>
  );
}

export function RatingPill({ rating, count }: { rating: number; count?: number }) {
  if (!rating) return <span className="text-[12px] font-bold text-brand-600">New</span>;
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-accent-500" aria-hidden>
        <path d="M12 2.5 14.9 8.3l6.4.9-4.6 4.5 1.1 6.3L12 17l-5.8 3 1.1-6.3L2.7 9.2l6.4-.9L12 2.5Z" />
      </svg>
      {rating.toFixed(1)}
      {count !== undefined && <span className="font-medium text-stone-500">({count})</span>}
    </span>
  );
}

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: string; actions?: ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-accent-600">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-stone-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, hint, icon, tone = "brand" }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; tone?: "brand" | "accent" | "ink" }) {
  const iconTone = { brand: "bg-brand-50 text-brand-600", accent: "bg-accent-50 text-accent-600", ink: "bg-stone-100 text-ink" }[tone];
  return (
    <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm transition hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12.5px] font-bold text-stone-500">{label}</p>
        {icon && <span className={cn("grid h-9 w-9 place-items-center rounded-xl", iconTone)}>{icon}</span>}
      </div>
      <p className="mt-2 text-[26px] font-extrabold tracking-tight text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-stone-400">{hint}</p>}
    </div>
  );
}

export function EmptyState({ title, description, action, plain = false, showIcon = true }: { title: string; description?: string; action?: ReactNode; plain?: boolean; showIcon?: boolean }) {
  return (
    <div className={cn("px-6 py-14 text-center", !plain && "rounded-3xl border border-dashed border-stone-300 bg-cream")}>
      {showIcon && <p className="text-3xl">🌱</p>}
      <h3 className={cn("text-lg font-extrabold text-ink", showIcon && "mt-3")}>{title}</h3>
      {description && <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-500">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm", className)}>{children}</div>;
}

type ButtonVariant = "primary" | "accent" | "outline" | "ghost" | "danger" | "dark";

const BUTTONS: Record<ButtonVariant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 shadow-sm",
  accent: "bg-accent-500 text-white hover:bg-accent-600 shadow-sm",
  outline: "border border-stone-300 bg-white text-stone-700 hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700",
  ghost: "text-stone-600 hover:bg-stone-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
  dark: "bg-ink text-white hover:bg-black",
};

export function buttonClass(variant: ButtonVariant = "primary", size: "sm" | "md" | "lg" = "md") {
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4.5 py-2.5 text-sm", lg: "px-6 py-3.5 text-[15px]" };
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-extrabold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    BUTTONS[variant],
    sizes[size],
  );
}
