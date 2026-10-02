import type { Metadata } from "next";
import { ASSETS } from "@/shared/constants/assets";
import { BRAND } from "@/shared/constants/branding";

const deployedHost = process.env.NEXT_PUBLIC_APP_URL
  ?? process.env.APP_URL
  ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined)
  ?? (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : undefined)
  ?? process.env.RENDER_EXTERNAL_URL;

export const SITE_URL = (deployedHost ?? "http://localhost:3000").replace(/\/$/, "");

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  noIndex?: boolean;
  type?: "website" | "article";
}

/** Consistent canonical, OpenGraph and Twitter metadata for every public page. */
export function pageMetadata(input: PageMetadataInput): Metadata {
  const image = absoluteUrl(input.image ?? ASSETS.ogImage);
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: absoluteUrl(input.path) },
    robots: input.noIndex ? { index: false, follow: true, noarchive: true } : { index: true, follow: true },
    openGraph: {
      type: input.type ?? "website",
      title: input.title,
      description: input.description,
      url: absoluteUrl(input.path),
      siteName: BRAND.name,
      locale: "en_KE",
      images: [{ url: image, width: 1200, height: 630, alt: input.imageAlt ?? BRAND.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [image],
    },
  };
}
