import { and, count, desc, eq, isNull, sql, type SQL } from "drizzle-orm";
import { db, type DbExecutor } from "@/db";
import { users, type NewUserRow } from "@/db/schema";
import type { UserRole } from "@/shared/constants/permissions";
import { matchAnyText, searchRankOrder } from "./search-utils";

export const userRepository = {
  findById: async (id: string) => (await db.select().from(users).where(eq(users.id, id)).limit(1))[0] ?? null,

  findProfileById: async (id: string) =>
    (await db.select({
      name: users.name,
      email: users.email,
      phone: users.phone,
      avatarUrl: users.avatarUrl,
      avatarPublicId: users.avatarPublicId,
    }).from(users).where(and(eq(users.id, id), isNull(users.archivedAt))).limit(1))[0] ?? null,

  findByEmail: async (email: string, executor: DbExecutor = db) =>
    (await executor.select().from(users).where(and(eq(users.email, email.toLowerCase()), isNull(users.archivedAt))).limit(1))[0] ?? null,

  create: async (input: NewUserRow, executor: DbExecutor = db) =>
    (await executor.insert(users).values({ ...input, email: input.email.toLowerCase() }).returning())[0],

  update: async (id: string, patch: Partial<NewUserRow>, executor: DbExecutor = db) =>
    (await executor.update(users).set({ ...patch, updatedAt: new Date() }).where(eq(users.id, id)).returning())[0],

  list: async (filter: { q?: string; role?: UserRole; limit?: number }) => {
    const conditions: SQL[] = [];
    if (filter.role) conditions.push(eq(users.role, filter.role));
    if (filter.q) {
      conditions.push(matchAnyText(
        [users.name, users.email, users.phone, sql`${users.role}::text`, sql`${users.adminRole}::text`, sql`${users.status}::text`],
        filter.q,
      )!);
    }
    const order = filter.q
      ? [searchRankOrder(
          [users.name, users.email, users.phone, sql`${users.role}::text`, sql`${users.adminRole}::text`, sql`${users.status}::text`],
          filter.q,
        ), desc(users.createdAt)]
      : [desc(users.createdAt)];

    return db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        role: users.role,
        adminRole: users.adminRole,
        status: users.status,
        archivedAt: users.archivedAt,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(...order)
      .limit(filter.limit ?? 100);
  },

  incrementSessionVersion: async (id: string) =>
    (await db
      .update(users)
      .set({ sessionVersion: sql`${users.sessionVersion} + 1`, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning({ sessionVersion: users.sessionVersion }))[0],

  countByRole: () => db.select({ role: users.role, total: count() }).from(users).groupBy(users.role),
};
