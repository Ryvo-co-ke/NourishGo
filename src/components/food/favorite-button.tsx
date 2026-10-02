"use client";

import { useState, type MouseEvent } from "react";
import { Heart } from "lucide-react";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";
import { cn } from "@/shared/utils";

export function FavoriteButton({ listingId, initialActive, className }: { listingId: string; initialActive: boolean; className?: string }) {
  const [active, setActive] = useState(initialActive);
  const [busy, setBusy] = useState(false);

  const toggle = async (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setBusy(true);
    setActive((v) => !v);
    try {
      const result = await apiRequest<{ active: boolean }>(API.favorites.toggle, "POST", { listingId });
      setActive(result.active);
    } catch {
      setActive(initialActive);
      window.location.href = ROUTES.login;
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={busy}
      aria-label={active ? "Remove from saved" : "Save"}
      className={cn("grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-pill ring-1 ring-black/5 transition hover:scale-110", className)}
    >
      <Heart className={cn("h-4 w-4 transition", active ? "fill-accent-500 text-accent-500" : "text-ink")} />
    </button>
  );
}
