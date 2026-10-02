"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { buttonClass } from "@/components/ui/primitives";
import { apiRequest } from "@/shared/http/client";
import { cn } from "@/shared/utils";
import { ConfirmationModal } from "./confirmation-modal";

/**
 * Generic "call an endpoint, then refresh" button. Every approve / reject /
 * suspend / remove action in the dashboards is this one component.
 */
export function ActionButton({
  endpoint,
  method = "POST",
  body,
  confirm,
  promptReason,
  variant = "outline",
  size = "sm",
  redirectTo,
  children,
  className,
}: {
  endpoint: string;
  method?: "POST" | "PUT" | "PATCH" | "DELETE";
  body?: Record<string, unknown>;
  confirm?: string;
  promptReason?: string;
  variant?: Parameters<typeof buttonClass>[0];
  size?: Parameters<typeof buttonClass>[1];
  redirectTo?: string;
  children: ReactNode;
  className?: string;
}) {
  const router = useRouter();
  const [transitionPending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const pending = busy || transitionPending;

  const run = async () => {
    let payload = body;
    if (promptReason) {
      const reason = window.prompt(promptReason);
      if (reason === null) return;
      payload = { ...body, reason };
    }
    setError(null);
    setBusy(true);
    try {
      await apiRequest(endpoint, method, payload);
      setConfirmOpen(false);
      startTransition(() => {
        if (redirectTo) router.push(redirectTo);
        router.refresh();
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <span className="inline-flex flex-col items-start gap-1">
        <button
          type="button"
          onClick={() => confirm ? setConfirmOpen(true) : void run()}
          disabled={pending}
          className={cn(buttonClass(variant, size), className)}
        >
          {pending ? "Working…" : children}
        </button>
        {error && <span className="max-w-[220px] text-[11px] font-semibold text-red-600">{error}</span>}
      </span>
      {confirm && (
        <ConfirmationModal
          open={confirmOpen}
          title="Please confirm"
          confirmLabel={typeof children === "string" ? children : "Confirm"}
          pending={pending}
          destructive={variant === "danger" || method === "DELETE"}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={run}
        >
          {confirm}
          {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}
        </ConfirmationModal>
      )}
    </>
  );
}
