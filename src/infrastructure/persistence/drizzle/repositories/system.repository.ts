import { and, count, desc, eq, gte, sql, type SQL } from "drizzle-orm";
import { db, type DbExecutor } from "@/db";
import { auditLogs, notifications, payments, reservations } from "@/db/schema";

type NewAudit = typeof auditLogs.$inferInsert;

export const auditRepository = {
  record: (entry: NewAudit, executor: DbExecutor = db) => executor.insert(auditLogs).values(entry),
  list: (limit = 150) => db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit),
};

export const notificationRepository = {
  create: (entry: typeof notifications.$inferInsert, executor: DbExecutor = db) => executor.insert(notifications).values(entry),
  listForUser: (userId: string) =>
    db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(20),
};

export interface ScopeFilter {
  consumerId?: string;
  vendorId?: string;
}

function scope(filter: ScopeFilter): SQL[] {
  const conditions: SQL[] = [];
  if (filter.consumerId) conditions.push(eq(reservations.consumerId, filter.consumerId));
  if (filter.vendorId) conditions.push(eq(reservations.vendorId, filter.vendorId));
  return conditions;
}

export const statsRepository = {
  /** Totals over collected reservations – the input for impact calculations. */
  collectedTotals: async (filter: ScopeFilter = {}) => {
    const [row] = await db
      .select({
        items: sql<number>`coalesce(sum(${reservations.quantity}), 0)::int`,
        originalValueCents: sql<number>`coalesce(sum(${reservations.originalUnitPriceCents} * ${reservations.quantity}), 0)::bigint`,
        paidCents: sql<number>`coalesce(sum(${reservations.totalCents}), 0)::bigint`,
        orders: count(),
      })
      .from(reservations)
      .where(and(eq(reservations.status, "collected"), ...scope(filter)));
    return {
      items: Number(row?.items ?? 0),
      originalValueCents: Number(row?.originalValueCents ?? 0),
      paidCents: Number(row?.paidCents ?? 0),
      orders: Number(row?.orders ?? 0),
    };
  },

  reservationsByStatus: (filter: ScopeFilter = {}) =>
    db
      .select({ status: reservations.status, total: count() })
      .from(reservations)
      .where(filter.consumerId || filter.vendorId ? and(...scope(filter)) : undefined)
      .groupBy(reservations.status),

  /** Paid revenue grouped per day for the last `days` days. */
  revenueByDay: async (days: number, filter: ScopeFilter = {}) => {
    const since = new Date(Date.now() - days * 86_400_000);
    const day = sql<string>`to_char(date_trunc('day', ${payments.paidAt}), 'YYYY-MM-DD')`;
    const rows = await db
      .select({ day, cents: sql<number>`sum(${payments.amountCents})::bigint` })
      .from(payments)
      .innerJoin(reservations, eq(reservations.id, payments.reservationId))
      .where(and(eq(payments.status, "success"), gte(payments.paidAt, since), ...scope(filter)))
      .groupBy(day)
      .orderBy(day);
    const byDay = new Map(rows.map((r) => [r.day, Number(r.cents)]));
    return Array.from({ length: days }, (_, i) => {
      const date = new Date(Date.now() - (days - 1 - i) * 86_400_000);
      const key = date.toISOString().slice(0, 10);
      return { day: key, cents: byDay.get(key) ?? 0 };
    });
  },

  successfulRevenue: async (filter: ScopeFilter = {}) => {
    const [row] = await db
      .select({ cents: sql<number>`coalesce(sum(${payments.amountCents}), 0)::bigint` })
      .from(payments)
      .innerJoin(reservations, eq(reservations.id, payments.reservationId))
      .where(and(eq(payments.status, "success"), ...scope(filter)));
    return Number(row?.cents ?? 0);
  },
};
