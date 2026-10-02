/**
 * Seeds demo data. Refuses to run unless SEED_ENABLED=true.
 * Usage: npx tsx scripts/seed.ts
 */
import "./load-env";
import { systemService } from "../src/modules/system";
import { pool } from "../src/db";

systemService
  .seed()
  .then((result) => console.log(`✔ Seed: ${result}`))
  .catch((error) => {
    console.error("✖ Seed failed", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
