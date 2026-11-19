import { permanentRedirect, notFound } from "next/navigation";
import { LEGAL_DOCUMENTS, type LegalDocument } from "@/shared/constants/legal";
import { ROUTES } from "@/shared/constants/endpoints";

type Params = Promise<{ slug: string }>;

const isLegalSlug = (slug: string): slug is LegalDocument["slug"] => slug in LEGAL_DOCUMENTS;

export default async function LegacyLegalPage({ params }: { params: Params }) {
  const { slug } = await params;
  if (!isLegalSlug(slug)) notFound();
  permanentRedirect(ROUTES.legal(slug));
}
