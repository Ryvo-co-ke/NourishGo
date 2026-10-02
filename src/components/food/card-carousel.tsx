"use client";

import Image from "next/image";
import { useState, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/shared/utils";

export function CardCarousel({ images, title, className, sizes = "(max-width: 640px) 80vw, 320px" }: { images: string[]; title: string; className?: string; sizes?: string }) {
  const [index, setIndex] = useState(0);
  const total = images.length;

  const go = (event: MouseEvent, step: number) => {
    event.preventDefault();
    event.stopPropagation();
    setIndex((current) => (current + step + total) % total);
  };

  return (
    <div className={cn("group/carousel relative h-full w-full overflow-hidden", className)}>
      {images.map((src, i) => (
        <Image
          key={src + i}
          src={src}
          alt={`${title} photo ${i + 1}`}
          fill
          sizes={sizes}
          unoptimized={src.startsWith("https://images.unsplash.com/")}
          className={cn("object-cover transition duration-500 group-hover:scale-[1.04]", i === index ? "opacity-100" : "opacity-0")}
        />
      ))}
      {total > 1 && (
        <>
          <button onClick={(e) => go(e, -1)} aria-label="Previous photo" className="absolute left-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow transition group-hover/carousel:opacity-100">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={(e) => go(e, 1)} aria-label="Next photo" className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow transition group-hover/carousel:opacity-100">
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1">
            {images.map((src, i) => (
              <span key={src + i} className={cn("h-1.5 rounded-full bg-white transition-all", i === index ? "w-4" : "w-1.5 opacity-60")} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
