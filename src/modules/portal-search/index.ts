import "server-only";
import { portalSearchRepository } from "@/infrastructure/persistence/drizzle/repositories";
import type { CurrentUser } from "@/modules/auth";
import { vendorRepository } from "@/infrastructure/persistence/drizzle/repositories";
import { ROUTES } from "@/shared/constants/endpoints";
import { PERMISSIONS } from "@/shared/constants/permissions";

interface SearchCandidate {
  kind: string;
  title: string;
  href: string;
  detail: string;
  searchable: string[];
}

function score(query: string, candidate: SearchCandidate) {
  const normalizedQuery = query.normalize("NFKD").toLocaleLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").trim();
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const fields = candidate.searchable.map((field, index) => ({
    value: field.normalize("NFKD").toLocaleLowerCase(),
    weight: index === 0 ? 12 : index === 1 ? 8 : 4,
  }));
  let score = 0;
  for (const { value, weight } of fields) {
    if (value === normalizedQuery) score = Math.max(score, 100 + weight);
    else if (value.startsWith(normalizedQuery)) score = Math.max(score, 75 + weight);
    else if (value.includes(normalizedQuery)) score = Math.max(score, 55 + weight);
  }
  for (const term of terms) {
    const best = fields.reduce((result, { value, weight }) => {
      if (value === term) return Math.max(result, 16 + weight);
      if (value.split(/\s+/).some((word) => word.startsWith(term))) return Math.max(result, 10 + weight);
      if (value.includes(term)) return Math.max(result, 5 + weight);
      return result;
    }, 0);
    score += best;
  }
  return score;
}

function cleanTerms(query: string) {
  return [...new Set(query.normalize("NFKD").toLocaleLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((term) => term.length > 1))].slice(0, 6);
}

export async function searchPortal(user: CurrentUser, query: string) {
  const q = query.trim();
  const terms = cleanTerms(q);
  if (terms.length === 0) return [];

  const vendor = user.role === "vendor" ? await vendorRepository.findByUserId(user.id) : null;
  if (user.role === "vendor" && !vendor) return [];
  const tasks: Promise<SearchCandidate[]>[] = [];

  if (user.permissions.has(PERMISSIONS.manageOwnListings) || user.permissions.has(PERMISSIONS.moderateListings)) {
    tasks.push(portalSearchRepository.listings(terms, user.role === "vendor" ? vendor?.id : undefined).then((rows) => rows.map((row) => ({
      kind: "Listing",
      title: row.title,
      detail: `${row.vendorName} · ${row.neighborhood} · ${row.category.replace(/_/g, " ")} · ${row.status}`,
      href: user.role === "vendor"
        ? `${ROUTES.vendor.listings}?q=${encodeURIComponent(q)}`
        : `${ROUTES.admin.listings}?q=${encodeURIComponent(q)}`,
      searchable: [row.title, row.category, row.vendorName, row.neighborhood, row.status],
    }))));
  }

  if (user.permissions.has(PERMISSIONS.viewOwnSales) || user.permissions.has(PERMISSIONS.viewReservations)) {
    tasks.push(portalSearchRepository.reservations(terms, user.role === "vendor" ? vendor?.id : undefined).then((rows) => rows.map((row) => ({
      kind: "Reservation",
      title: row.title,
      detail: `${row.listingTitle} · ${row.consumerName} · ${row.status}`,
      href: user.role === "vendor"
        ? `${ROUTES.vendor.orders}?q=${encodeURIComponent(q)}`
        : `${ROUTES.admin.reservations}?q=${encodeURIComponent(q)}`,
      searchable: [row.title, row.listingTitle, row.consumerName, row.vendorName, row.status],
    }))));
  }

  if (user.permissions.has(PERMISSIONS.reviewVendors)) {
    tasks.push(portalSearchRepository.vendors(terms).then((rows) => rows.map((row) => ({
      kind: "Vendor",
      title: row.title,
      detail: `${row.ownerName} · ${row.neighborhood}, ${row.city} · ${row.status}`,
      href: `${ROUTES.admin.vendors}?q=${encodeURIComponent(q)}`,
      searchable: [row.title, row.ownerName, row.ownerEmail, row.neighborhood, row.city, row.status],
    }))));
  }

  if (user.permissions.has(PERMISSIONS.manageUsers)) {
    tasks.push(portalSearchRepository.users(terms).then((rows) => rows.map((row) => ({
      kind: "User",
      title: row.title,
      detail: `${row.email} · ${row.role} · ${row.status}`,
      href: `${ROUTES.admin.users}?q=${encodeURIComponent(q)}`,
      searchable: [row.title, row.email, row.role, row.status],
    }))));
  }

  if (user.permissions.has(PERMISSIONS.viewPayments)) {
    tasks.push(portalSearchRepository.payments(terms).then((rows) => rows.map((row) => ({
      kind: "Payment",
      title: row.title,
      detail: `${row.listingTitle} · ${row.consumerName} · ${row.status}`,
      href: `${ROUTES.admin.payments}?q=${encodeURIComponent(q)}`,
      searchable: [row.title, row.listingTitle, row.consumerName, row.vendorName, row.status],
    }))));
  }

  const candidates = (await Promise.all(tasks)).flat();
  return candidates
    .map((candidate) => ({ ...candidate, score: score(q, candidate) }))
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 8)
    .map(({ kind, title, detail, href }) => ({ kind, title, detail, href }));
}
