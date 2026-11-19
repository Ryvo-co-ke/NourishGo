import { desc, ilike, or, sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

type TextSearchField = AnyPgColumn | SQL;

function searchTerms(query: string) {
  const terms = [...new Set(
    query
      .normalize("NFKD")
      .toLocaleLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((term) => term.length > 1),
  )];
  return terms.length ? terms : [query.trim()];
}

function escapedTerm(term: string) {
  return term.replace(/[\\%_]/g, "\\$&");
}

export function matchAnyText(fields: TextSearchField[], query: string): SQL | undefined {
  if (!query.trim()) return undefined;
  const terms = searchTerms(query);
  return or(...terms.map((term) => {
    const escaped = escapedTerm(term);
    return or(...fields.map((field) => ilike(field, `%${escaped}%`))!);
  })!);
}

export function rankAnyText(fields: TextSearchField[], query: string): SQL {
  const phrase = escapedTerm(query.trim().toLocaleLowerCase());
  const terms = searchTerms(query);
  const scores: SQL[] = [];

  fields.forEach((field, index) => {
    const weight = Math.max(2, 10 - index * 2);
    scores.push(sql`case
      when lower(${field}) = ${query.trim().toLocaleLowerCase()} then ${100 + weight}
      when ${field} ilike ${`${phrase}%`} then ${70 + weight}
      when ${field} ilike ${`%${phrase}%`} then ${50 + weight}
      else 0 end`);
    for (const term of terms) {
      scores.push(sql`case when ${field} ilike ${`%${escapedTerm(term)}%`} then ${weight} else 0 end`);
    }
  });

  return sql`(${sql.join(scores, sql` + `)})`;
}

export const searchRankOrder = (fields: TextSearchField[], query: string) => desc(rankAnyText(fields, query));
