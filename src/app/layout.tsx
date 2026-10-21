import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { ToastProvider } from "@/components/ui/toast-provider";
import { BRAND } from "@/shared/constants/branding";
import { ASSETS } from "@/shared/constants/assets";
import { THEME, themeToCssVariables } from "@/shared/constants/theme";
import { absoluteUrl, SITE_URL } from "@/shared/seo/site";
import "./globals.css";

const jakarta = localFont({
  src: "../../public/fonts/plus-jakarta-sans.woff2",
  weight: "400 800",
  variable: "--font-jakarta",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Good food deserves a second chance", template: `%s | ${BRAND.name}` },
  description: "Find quality surplus meals, bakery items and fresh produce near you in Nairobi for less. Reserve food from local businesses and collect it before it goes to waste.",
  applicationName: BRAND.name,
  category: "food and drink",
  creator: BRAND.name,
  publisher: BRAND.name,
  authors: [{ name: BRAND.name, url: SITE_URL }],
  icons: { icon: "/icon.svg", shortcut: ASSETS.favicon, apple: ASSETS.favicon },
  manifest: "/manifest.webmanifest",
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  robots: {
    googleBot: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    title: "Good food deserves a second chance",
    description: "Find quality surplus meals, bakery items and fresh produce near you in Nairobi for less. Reserve food from local businesses and collect it before it goes to waste.",
    url: SITE_URL,
    siteName: BRAND.name,
    images: [{ url: absoluteUrl(ASSETS.ogImage), secureUrl: absoluteUrl(ASSETS.ogImage), type: "image/png", width: 2000, height: 2000, alt: "NourishGo logo with its Turning Surplus Into Sustenance tagline" }],
    type: "website",
    locale: "en_KE",
  },
  twitter: {
    card: "summary_large_image",
    title: "Good food deserves a second chance",
    description: "Find quality surplus meals, bakery items and fresh produce near you in Nairobi for less. Reserve food from local businesses and collect it before it goes to waste.",
    images: [{ url: absoluteUrl(ASSETS.ogImage), alt: "NourishGo logo with its Turning Surplus Into Sustenance tagline" }],
  },
};

export const viewport: Viewport = { themeColor: THEME.colors.brand[600], colorScheme: "light" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-KE" className={jakarta.variable}>
      <head suppressHydrationWarning>
        <style dangerouslySetInnerHTML={{ __html: themeToCssVariables() }} />
      </head>
      <body className="min-h-screen bg-white font-sans text-ink antialiased">
        <GoogleAnalytics />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
