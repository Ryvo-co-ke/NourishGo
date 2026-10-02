import type { Metadata } from "next";
import { ASSETS } from "@/shared/constants/assets";
import { BRAND } from "@/shared/constants/branding";

const productionFallback = "https://nourishgo.ryvo.co.ke";
const localFallback = "http://localhost:3000";

function normalizeOrigin(value: string): string {
  const url = new URL(value);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("The public site URL must use HTTP or HTTPS.");
  }
  return url.origin;
}

const configuredOrigins = [
  process.env.NEXT_PUBLIC_APP_URL,
  process.env.APP_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : undefined,
  process.env.RENDER_EXTERNAL_URL,
]
  .filter((value): value is string => Boolean(value?.trim()))
  .map((value) => normalizeOrigin(value.trim()));

export const SITE_URL =
  configuredOrigins.find((origin) => {
    if (process.env.NODE_ENV !== "production") return true;
    const hostname = new URL(origin).hostname;
    return hostname !== "localhost" && hostname !== "127.0.0.1";
  }) ?? (process.env.NODE_ENV === "production" ? productionFallback : localFallback);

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
  absoluteTitle?: boolean;
  type?: "website" | "article";
}

const SOCIAL_IMAGE = {
  url: absoluteUrl(ASSETS.ogImage),
  secureUrl: absoluteUrl(ASSETS.ogImage),
  type: "image/png",
  width: 2000,
  height: 2000,
  alt: "NourishGo logo with its Turning Surplus Into Sustenance tagline",
};

/** Consistent canonical, OpenGraph and Twitter metadata for every public page. */
export function pageMetadata(input: PageMetadataInput): Metadata {
  const image = absoluteUrl(input.image ?? ASSETS.ogImage);
  const isDefaultImage = !input.image || input.image === ASSETS.ogImage;
  return {
    title: input.absoluteTitle ? { absolute: input.title } : input.title,
    description: input.description,
    alternates: { canonical: absoluteUrl(input.path) },
    robots: input.noIndex
      ? { index: false, follow: true, noarchive: true, googleBot: { index: false, follow: true, noarchive: true } }
      : { index: true, follow: true },
    openGraph: {
      type: input.type ?? "website",
      title: input.title,
      description: input.description,
      url: absoluteUrl(input.path),
      siteName: BRAND.name,
      locale: "en_KE",
      images: [{
        url: image,
        secureUrl: image,
        type: isDefaultImage ? SOCIAL_IMAGE.type : undefined,
        width: isDefaultImage ? SOCIAL_IMAGE.width : undefined,
        height: isDefaultImage ? SOCIAL_IMAGE.height : undefined,
        alt: input.imageAlt ?? (isDefaultImage ? SOCIAL_IMAGE.alt : BRAND.name),
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [{ url: image, alt: input.imageAlt ?? (isDefaultImage ? SOCIAL_IMAGE.alt : BRAND.name) }],
    },
  };
}
