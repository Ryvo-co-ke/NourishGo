import type { ReactNode } from "react";
import { EmptyState } from "@/components/ui/primitives";
import { cn } from "@/shared/utils";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

/** One table for every admin and vendor list. Columns decide what to render. */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  plainEmpty = false,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
  plainEmpty?: boolean;
}) {
  if (!rows.length) return <EmptyState title={emptyTitle} description={emptyDescription} plain={plainEmpty} showIcon={!plainEmpty} />;
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50/70">
            <tr>
              {columns.map((column) => (
                <th key={column.header} className={cn("px-4 py-3 text-[11px] font-extrabold uppercase tracking-wider text-stone-500", column.className)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((row) => (
              <tr key={rowKey(row)} className="transition hover:bg-brand-50/40">
                {columns.map((column) => (
                  <td key={column.header} className={cn("px-4 py-3 align-middle text-stone-700", column.className)}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
