import { eq } from "drizzle-orm";
import { db } from "../../db";
import { users } from "../../db/schema";
import { passwordHasher } from "../../infrastructure/auth/password";
import { isSeeded, resetDatabase, seedDatabase } from "../../infrastructure/persistence/seed/seeder";
import { auditRepository } from "../../infrastructure/persistence/drizzle/repositories/system.repository";
import { env, isCloudinaryConfigured, securityConfigurationWarnings } from "../../shared/config/env";
import { logger } from "../../shared/logger";

/**
 * Operational tasks controlled by environment flags. Relative imports on
 * purpose: these also run from plain `tsx` scripts and the Docker entrypoint.
 */
export const systemService = {
  /** Creates or repairs the super admin from SUPER_ADMIN_* variables. Never logs the password. */
  async bootstrapSuperAdmin(): Promise<"created" | "updated" | "unchanged" | "skipped"> {
    const config = env();
    if (!config.BOOTSTRAP_SUPER_ADMIN) {
      logger.info("Super-admin bootstrap skipped", { reason: "BOOTSTRAP_SUPER_ADMIN=false" });
      return "skipped";
    }
    if (!config.SUPER_ADMIN_EMAIL || config.SUPER_ADMIN_PASSWORD.length < 8) {
      logger.warn("BOOTSTRAP_SUPER_ADMIN is true but SUPER_ADMIN_EMAIL / SUPER_ADMIN_PASSWORD (8+ chars) are missing.");
      return "skipped";
    }
    const email = config.SUPER_ADMIN_EMAIL.toLowerCase();
    logger.info("Super-admin bootstrap started", { email });
    const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!existing) {
      const [created] = await db
        .insert(users)
        .values({
          name: config.SUPER_ADMIN_NAME,
          email,
          phone: config.SUPER_ADMIN_PHONE || null,
          passwordHash: await passwordHasher.hash(config.SUPER_ADMIN_PASSWORD),
          role: "admin",
          adminRole: "super_admin",
        })
        .returning();
      await auditRepository.record({ actorId: null, actorLabel: "System", action: "admin.bootstrapped", entityType: "user", entityId: created.id, metadata: { email } });
      logger.info("Super admin created", { email });
      return "created";
    }

    const passwordMatches = await passwordHasher.verify(config.SUPER_ADMIN_PASSWORD, existing.passwordHash);
    const roleMatches = existing.role === "admin" && existing.adminRole === "super_admin" && existing.status === "active";
    if (passwordMatches && roleMatches) {
      logger.info("Super admin unchanged", { email, reason: "credentials-and-role-match" });
      return "unchanged";
    }

    await db
      .update(users)
      .set({
        role: "admin",
        adminRole: "super_admin",
        status: "active",
        ...(passwordMatches ? {} : { passwordHash: await passwordHasher.hash(config.SUPER_ADMIN_PASSWORD) }),
        updatedAt: new Date(),
      })
      .where(eq(users.id, existing.id));
    logger.info("Super admin updated from environment", {
      email,
      passwordUpdated: !passwordMatches,
      roleOrStatusUpdated: !roleMatches,
    });
    return "updated";
  },

  /** Seeds demo data only when SEED_ENABLED=true. Idempotent unless SEED_RESET_DATABASE=true. */
  async seed(options: { force?: boolean } = {}): Promise<string> {
    const config = env();
    if (!config.SEED_ENABLED && !options.force) {
      logger.info("Demo-data seeding skipped", { reason: "SEED_ENABLED=false", databaseModified: false });
      return "skipped (SEED_ENABLED=false)";
    }
    const started = Date.now();
    logger.info("Demo-data seeding started", { resetDatabase: config.SEED_RESET_DATABASE });
    if (config.SEED_RESET_DATABASE) {
      logger.warn("SEED_RESET_DATABASE=true – wiping all data before seeding");
      logger.info("Resetting database before demo-data seeding");
      await resetDatabase();
    } else if (await isSeeded()) {
      logger.info("Demo-data seeding skipped", { reason: "demo-data-already-present", databaseModified: false });
      return "skipped (already seeded)";
    }
    logger.info("Inserting demo accounts, vendors, listings, reservations and supporting records");
    const result = await seedDatabase();
    logger.info("Demo-data seeding completed", { ...result, durationMs: Date.now() - started });
    if (config.SEED_RESET_DATABASE) await systemService.bootstrapSuperAdmin();
    return `seeded ${result.users} users, ${result.listings} listings, ${result.reservations} reservations`;
  },

  async runStartupTasks() {
    const started = Date.now();
    logger.info("Application startup tasks started");
    if (isCloudinaryConfigured()) {
      logger.info("Cloudinary configured", { folder: env().CLOUDINARY_FOLDER });
    } else {
      logger.info("Cloudinary setup skipped", { reason: "credentials-not-configured" });
    }
    for (const warning of securityConfigurationWarnings()) logger.warn("Security configuration", { warning });

    let seed = "failed";
    try {
      logger.info("Startup task started", { task: "demo-data-seeding" });
      seed = await systemService.seed();
      logger.info("Startup task completed", { task: "demo-data-seeding", result: seed });
    } catch (error) {
      logger.error("Startup task failed", {
        task: "demo-data-seeding",
        error: error instanceof Error ? error.message : String(error),
      });
    }

    let superAdmin = "failed";
    try {
      logger.info("Startup task started", { task: "super-admin-bootstrap" });
      superAdmin = await systemService.bootstrapSuperAdmin();
      logger.info("Startup task completed", { task: "super-admin-bootstrap", result: superAdmin });
    } catch (error) {
      logger.error("Startup task failed", {
        task: "super-admin-bootstrap",
        error: error instanceof Error ? error.message : String(error),
      });
    }

    logger.info("Application startup tasks finished", {
      durationMs: Date.now() - started,
      seed,
      superAdmin,
    });
  },
};
