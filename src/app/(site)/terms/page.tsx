import type { Metadata } from "next";
import { LegalDocumentPage, legalDocumentMetadata } from "@/components/legal/legal-document-page";

export const metadata: Metadata = legalDocumentMetadata("terms");

export default function TermsPage() {
  return <LegalDocumentPage slug="terms" />;
}
