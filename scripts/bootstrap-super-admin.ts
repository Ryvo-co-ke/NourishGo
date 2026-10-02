/**
 * Creates / repairs the super admin from SUPER_ADMIN_* when BOOTSTRAP_SUPER_ADMIN=true.
 * Usage: npx tsx scripts/bootstrap-super-admin.ts
 */
import "./load-env";
import { systemService } from "../src/modules/system";
import { pool } from "../src/db";

systemService
  .bootstrapSuperAdmin()
  .then((result) => console.log(`✔ Super admin: ${result}`))
  .catch((error) => {
    console.error("✖ Bootstrap failed", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
