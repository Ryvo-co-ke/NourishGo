import { Card } from "@/components/ui/primitives";
import { formatMoney } from "@/shared/utils";

/** Dependency-free bar chart – enough for a 14-day revenue trend. */
export function RevenueChart({ data, title = "Revenue · last 14 days" }: { data: { day: string; cents: number }[]; title?: string }) {
  const max = Math.max(...data.map((d) => d.cents), 1);
  const total = data.reduce((sum, d) => sum + d.cents, 0);
  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-extrabold text-ink">{title}</p>
        <p className="text-sm font-extrabold text-brand-700">{formatMoney(total)}</p>
      </div>
      <div className="mt-6 flex h-44 items-end gap-1.5">
        {data.map((d) => (
          <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end">
            <div
              className="rounded-t-lg bg-gradient-to-t from-brand-600 to-brand-400 transition group-hover:from-accent-600 group-hover:to-accent-400"
              style={{ height: `${Math.max((d.cents / max) * 100, d.cents ? 4 : 1.5)}%` }}
            />
            <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[10px] font-bold text-white group-hover:block">
              {formatMoney(d.cents)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[10px] font-semibold text-stone-400">
        <span>{data[0]?.day ? new Date(`${data[0].day}T00:00:00Z`).toLocaleDateString("en-KE", { timeZone: "UTC", day: "numeric", month: "short" }) : "—"}</span>
        <span>Today</span>
      </div>
    </Card>
  );
}
