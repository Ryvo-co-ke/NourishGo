"use client";

import { ApplicationError } from "@/components/shared/application-error";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ApplicationError error={error} reset={reset} />;
}
