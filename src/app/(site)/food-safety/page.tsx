import type { Metadata } from "next";
import { LegalDocumentPage, legalDocumentMetadata } from "@/components/legal/legal-document-page";

export const metadata: Metadata = legalDocumentMetadata("food-safety");

export default function FoodSafetyPage() {
  return <LegalDocumentPage slug="food-safety" />;
}
