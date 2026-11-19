"use client";

import { ApplicationError } from "@/components/shared/application-error";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-KE">
      <body>
        <ApplicationError error={error} reset={reset} />
      </body>
    </html>
  );
}
