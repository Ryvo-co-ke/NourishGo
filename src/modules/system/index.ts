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
    if (!config.BOOTSTRAP_SUPER_ADMIN) return "skipped";
    if (!config.SUPER_ADMIN_EMAIL || config.SUPER_ADMIN_PASSWORD.length < 8) {
      logger.warn("BOOTSTRAP_SUPER_ADMIN is true but SUPER_ADMIN_EMAIL / SUPER_ADMIN_PASSWORD (8+ chars) are missing.");
      return "skipped";
    }
    const email = config.SUPER_ADMIN_EMAIL.toLowerCase();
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
    if (passwordMatches && roleMatches) return "unchanged";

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
    logger.info("Super admin updated from environment", { email });
    return "updated";
  },

  /** Seeds demo data only when SEED_ENABLED=true. Idempotent unless SEED_RESET_DATABASE=true. */
  async seed(options: { force?: boolean } = {}): Promise<string> {
    const config = env();
    if (!config.SEED_ENABLED && !options.force) return "skipped (SEED_ENABLED=false)";
    if (config.SEED_RESET_DATABASE) {
      logger.warn("SEED_RESET_DATABASE=true – wiping all data before seeding");
      await resetDatabase();
    } else if (await isSeeded()) {
      return "skipped (already seeded)";
    }
    const result = await seedDatabase();
    logger.info("Database seeded", result);
    if (config.SEED_RESET_DATABASE) await systemService.bootstrapSuperAdmin();
    return `seeded ${result.users} users, ${result.listings} listings, ${result.reservations} reservations`;
  },

  async runStartupTasks() {
    if (isCloudinaryConfigured()) {
      logger.info("Cloudinary configured", { folder: env().CLOUDINARY_FOLDER });
    }
    for (const warning of securityConfigurationWarnings()) logger.warn("Security configuration", { warning });
    try {
      const seed = await systemService.seed();
      const admin = await systemService.bootstrapSuperAdmin();
      logger.info("Startup tasks finished", { seed, superAdmin: admin });
    } catch (error) {
      logger.error("Startup tasks failed", error);
    }
  },
};
