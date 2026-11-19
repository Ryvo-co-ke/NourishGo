"use client";

import type { Toast, ToastType } from "./toast-provider";

export function ToastContainer({
  toasts,
  removeToast,
}: {
  toasts: Toast[];
  removeToast: (id: number) => void;
}) {
  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-3 top-3 z-[100] flex flex-col items-stretch gap-2 sm:left-auto sm:right-5 sm:top-5 sm:w-[min(24rem,calc(100vw-2.5rem))]"
    >
      {toasts.map(({ id, message, type }) => {
        return (
          <div
            key={id}
            role={type === "error" ? "alert" : "status"}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-[#e6e7e8] px-4 py-3 text-stone-900 shadow-[0_8px_24px_rgba(15,23,42,0.16)] animate-fade-up"
          >
            <p className="min-w-0 flex-1 text-sm font-semibold leading-5">{message}</p>
            <button
              type="button"
              onClick={() => removeToast(id)}
              className="shrink-0 rounded-lg bg-black/10 px-3 py-2 text-xs font-bold text-stone-700 transition hover:bg-black/15 hover:text-ink"
            >
              Dismiss
            </button>
          </div>
        );
      })}
    </div>
  );
}
