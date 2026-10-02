/**
 * Applies SQL migrations from ./drizzle. Safe to run on every deploy.
 * Usage: npx tsx scripts/migrate.ts
 */
import "./load-env";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const started = Date.now();
  await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  await pool.end();
  console.log(`✔ Migrations applied in ${Date.now() - started}ms`);
}

main().catch((error) => {
  console.error("✖ Migration failed", error);
  process.exit(1);
});
