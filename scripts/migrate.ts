/**
 * Applies SQL migrations from ./drizzle with per-migration progress logging.
 * Usage: npx tsx scripts/migrate.ts
 */
import "./load-env";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Pool, type PoolClient } from "pg";
import { logger } from "../src/shared/logger";

interface JournalEntry {
  idx: number;
  when: number;
  tag: string;
  breakpoints: boolean;
}

interface MigrationJournal {
  entries: JournalEntry[];
}

interface AppliedMigration {
  hash: string;
  created_at: string | number;
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required to run migrations.");

  const { entries } = JSON.parse(await readFile("./drizzle/meta/_journal.json", "utf8")) as MigrationJournal;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 8_000 });
  const started = Date.now();
  let client: PoolClient | undefined;
  let lockAcquired = false;
  let currentMigration: string | undefined;
  let transactionStarted = false;

  try {
    logger.info("Database migration process started", { migrationCount: entries.length });
    client = await pool.connect();
    await client.query("SELECT pg_advisory_lock(hashtext($1))", ["nourishgo_migrations"]);
    lockAcquired = true;
    logger.info("Migration lock acquired");
    await client.query('CREATE SCHEMA IF NOT EXISTS "drizzle"');
    await client.query(`
      CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (
        id SERIAL PRIMARY KEY,
        hash text NOT NULL,
        created_at bigint
      )
    `);
    logger.info("Migration ledger ready", { schema: "drizzle", table: "__drizzle_migrations" });

    const { rows: appliedRows } = await client.query<AppliedMigration>(
      'SELECT hash, created_at FROM "drizzle"."__drizzle_migrations" ORDER BY created_at ASC',
    );
    const latestAppliedAt = appliedRows.reduce((latest, row) => Math.max(latest, Number(row.created_at)), 0);
    const appliedByTimestamp = new Map(appliedRows.map((row) => [String(row.created_at), row]));
    const pending: { entry: JournalEntry; statements: string[]; hash: string }[] = [];

    for (const entry of entries) {
      const migrationSql = (await readFile(`./drizzle/${entry.tag}.sql`, "utf8")).replace(/\r\n?/g, "\n");
      const hash = createHash("sha256").update(migrationSql).digest("hex");
      const windowsLineEndingHash = createHash("sha256").update(migrationSql.replace(/\n/g, "\r\n")).digest("hex");
      const recorded = appliedByTimestamp.get(String(entry.when));

      if (entry.when <= latestAppliedAt) {
        if (recorded && recorded.hash !== hash && recorded.hash !== windowsLineEndingHash) {
          throw new Error(`Checksum mismatch for ${entry.tag}. Its SQL differs from the version recorded in the database.`);
        }
        logger.info("Migration already applied", {
          migration: entry.tag,
          checksum: !recorded
            ? "covered-by-later-ledger-entry"
            : recorded.hash === hash
              ? "verified"
              : "verified-after-line-ending-normalization",
        });
        continue;
      }

      const statements = migrationSql.split("--> statement-breakpoint").filter((statement) => statement.trim().length > 0);
      pending.push({ entry, statements, hash });
      logger.info("Migration pending", { migration: entry.tag, statementCount: statements.length });
    }

    logger.info("Migration plan ready", { applied: entries.length - pending.length, pending: pending.length });
    if (pending.length === 0) {
      logger.info("Database schema is up to date", { durationMs: Date.now() - started });
      return;
    }

    await client.query("BEGIN");
    transactionStarted = true;
    for (const migration of pending) {
      currentMigration = migration.entry.tag;
      logger.info("Applying migration", {
        migration: currentMigration,
        sequence: `${migration.entry.idx + 1}/${entries.length}`,
        statements: migration.statements.length,
      });
      for (const [index, statement] of migration.statements.entries()) {
        logger.info("Executing migration statement", {
          migration: currentMigration,
          statement: `${index + 1}/${migration.statements.length}`,
        });
        await client.query(statement);
      }
      await client.query(
        'INSERT INTO "drizzle"."__drizzle_migrations" ("hash", "created_at") VALUES ($1, $2)',
        [migration.hash, migration.entry.when],
      );
      logger.info("Migration executed; awaiting transaction commit", { migration: currentMigration });
    }
    await client.query("COMMIT");
    transactionStarted = false;
    for (const migration of pending) {
      logger.info("Migration committed", { migration: migration.entry.tag, checksum: migration.hash });
    }
    logger.info("Database migrations completed", {
      applied: pending.length,
      durationMs: Date.now() - started,
    });
  } catch (error) {
    if (transactionStarted && client) await client.query("ROLLBACK");
    logger.error("Database migration process failed", {
      migration: currentMigration,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  } finally {
    try {
      if (client && lockAcquired) {
        await client.query("SELECT pg_advisory_unlock(hashtext($1))", ["nourishgo_migrations"]);
        logger.info("Migration lock released");
      }
    } finally {
      client?.release();
      await pool.end();
    }
  }
}

main().catch((error) => {
  console.error("Migration command exited unsuccessfully:", error);
  process.exitCode = 1;
});
