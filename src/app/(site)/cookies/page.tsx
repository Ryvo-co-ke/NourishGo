import type { Metadata } from "next";
import { LegalDocumentPage, legalDocumentMetadata } from "@/components/legal/legal-document-page";

export const metadata: Metadata = legalDocumentMetadata("cookies");

export default function CookiePolicyPage() {
  return <LegalDocumentPage slug="cookies" />;
}
