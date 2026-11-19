import type { Metadata } from "next";
import { LegalDocumentPage, legalDocumentMetadata } from "@/components/legal/legal-document-page";

export const metadata: Metadata = legalDocumentMetadata("privacy");

export default function PrivacyPage() {
  return <LegalDocumentPage slug="privacy" />;
}
