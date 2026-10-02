export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "NourishGo";

export const BRAND = {
  name: APP_NAME,
  tagline: "Rescue good food. Pay less. Waste nothing.",
  description:
    "NourishGo connects you with restaurants, bakeries, supermarkets and farmers selling quality surplus food at up to 70% off — reserve in seconds and collect with a QR code.",
  base: "Nairobi, Kenya",
  supportEmail: "hello@nourishgo.co.ke",
  currency: "KES",
  locale: "en-KE",
  year: 2026,
} as const;
