/**
 * Creates / repairs the super admin from SUPER_ADMIN_* when BOOTSTRAP_SUPER_ADMIN=true.
 * Usage: npx tsx scripts/bootstrap-super-admin.ts
 */
import "./load-env";
import { systemService } from "../src/modules/system";
import { pool } from "../src/db";
import { logger } from "../src/shared/logger";

logger.info("Super-admin bootstrap command started");

systemService
  .bootstrapSuperAdmin()
  .then((result) => {
    logger.info("Super-admin bootstrap command finished", { result });
  })
  .catch((error) => {
    logger.error("Super-admin bootstrap command failed", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
