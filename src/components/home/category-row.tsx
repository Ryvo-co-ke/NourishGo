"use client";

import type { ReactNode } from "react";
import { SectionHeading } from "@/components/ui/primitives";

export function CategoryRow({ title, href, children }: { title: string; href?: string; children: ReactNode }) {
  return (
    <section className="relative py-2">
      <SectionHeading title={title} href={href} />
      <div
        className="grid justify-start gap-4 sm:gap-5"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 300px))" }}
      >
        {children}
      </div>
    </section>
  );
}
