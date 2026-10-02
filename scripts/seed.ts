/**
 * Seeds demo data. Refuses to run unless SEED_ENABLED=true.
 * Usage: npx tsx scripts/seed.ts
 */
import "./load-env";
import { systemService } from "../src/modules/system";
import { pool } from "../src/db";
import { logger } from "../src/shared/logger";

logger.info("Demo seeding command started");
systemService
  .seed()
  .then((result) => logger.info("Demo seeding command finished", { result }))
  .catch((error) => {
    logger.error("Demo seeding command failed", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
