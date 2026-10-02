import type { CSSProperties } from "react";
import { MapPin, Search } from "lucide-react";
import { FOOD_CATEGORIES, FOOD_CATEGORY_META } from "@/shared/constants/food";
import { ROUTES } from "@/shared/constants/endpoints";
import { cn } from "@/shared/utils";

/** Plain GET form – works before JavaScript loads. */
export function SearchBar({ className, style, defaultQuery }: { className?: string; style?: CSSProperties; defaultQuery?: string }) {
  return (
    <form action={ROUTES.explore} className={cn("flex w-full max-w-2xl items-center gap-2 rounded-full border border-stone-200 bg-white p-2 pl-5 shadow-card", className)} style={style}>
      <Search className="h-5 w-5 shrink-0 text-brand-600" />
      <input
        name="q"
        defaultValue={defaultQuery}
        placeholder="Search meals, bakeries, neighbourhoods…"
        className="min-w-0 flex-1 bg-transparent py-2 text-[15px] font-medium text-ink outline-none placeholder:text-stone-400"
      />
      <div className="hidden items-center gap-1.5 border-l border-stone-200 pl-3 sm:flex">
        <MapPin className="h-4 w-4 text-accent-500" />
        <select name="category" defaultValue="" className="bg-transparent py-2 pr-2 text-sm font-semibold text-stone-600 outline-none">
          <option value="">All food</option>
          {FOOD_CATEGORIES.map((category) => (
            <option key={category} value={category}>{FOOD_CATEGORY_META[category].label}</option>
          ))}
        </select>
      </div>
      <button type="submit" className="rounded-full bg-brand-600 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-brand-700">
        Find food
      </button>
    </form>
  );
}
