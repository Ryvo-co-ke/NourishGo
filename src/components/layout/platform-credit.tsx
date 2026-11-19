import { BRAND } from "@/shared/constants/branding";

export function PlatformCredit({
  className,
  linkClassName,
}: {
  className?: string;
  linkClassName?: string;
}) {
  return (
    <p className={className}>
      © {BRAND.year} {BRAND.name}™. All rights reserved. Platform technology by{" "}
      <a
        href="https://ryvo.co.ke"
        target="_blank"
        rel="noopener noreferrer"
        className={linkClassName}
      >
        Ryvo™
      </a>
      .
    </p>
  );
}
