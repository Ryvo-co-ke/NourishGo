import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { JsonLd } from "@/components/seo/json-ld";
import { ToastProvider } from "@/components/ui/toast-provider";
import { BRAND } from "@/shared/constants/branding";
import { ASSETS } from "@/shared/constants/assets";
import { THEME, themeToCssVariables } from "@/shared/constants/theme";
import { absoluteUrl, SITE_URL } from "@/shared/seo/site";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name} — ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
  applicationName: BRAND.name,
  category: "food and drink",
  creator: BRAND.name,
  publisher: BRAND.name,
  keywords: [
    "surplus food Kenya",
    "discount food Nairobi",
    "food rescue Kenya",
    "cheap meals Nairobi",
    "reduce food waste",
    "restaurant surplus",
    "bakery deals Kenya",
  ],
  authors: [{ name: BRAND.name, url: SITE_URL }],
  icons: { icon: ASSETS.favicon, shortcut: ASSETS.favicon, apple: ASSETS.favicon },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    title: BRAND.name,
    description: BRAND.description,
    url: SITE_URL,
    siteName: BRAND.name,
    images: [{ url: absoluteUrl(ASSETS.ogImage), width: 1200, height: 630, alt: `${BRAND.name} surplus food marketplace` }],
    type: "website",
    locale: "en_KE",
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.name,
    description: BRAND.description,
    images: [absoluteUrl(ASSETS.ogImage)],
  },
};

export const viewport: Viewport = { themeColor: THEME.colors.brand[600], colorScheme: "light" };

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: BRAND.name,
  url: SITE_URL,
  logo: absoluteUrl(ASSETS.logo),
  email: BRAND.supportEmail,
  description: BRAND.description,
  address: { "@type": "PostalAddress", addressLocality: "Nairobi", addressCountry: "KE" },
  areaServed: { "@type": "Country", name: "Kenya" },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: BRAND.name,
  description: BRAND.description,
  publisher: { "@id": `${SITE_URL}/#organization` },
  inLanguage: "en-KE",
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/explore?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-KE" className={jakarta.variable}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeToCssVariables() }} />
        <JsonLd data={[organizationSchema, websiteSchema]} />
      </head>
      <body className="min-h-screen bg-white font-sans text-ink antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
