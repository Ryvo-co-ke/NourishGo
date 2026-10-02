import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { and, eq, gt, isNotNull, isNull, lt, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { passwordResetTokens, users } from "@/db/schema";
import { passwordHasher } from "@/infrastructure/auth/password";
import { auditService } from "@/modules/audit";
import { appUrl, notificationService } from "@/modules/notification";
import { emailTemplates } from "@/modules/notification/email-templates";
import { env } from "@/shared/config/env";
import { ROUTES } from "@/shared/constants/endpoints";
import { Errors } from "@/shared/errors";
import { logger } from "@/shared/logger";

export const requestResetSchema = z.object({ email: z.string().trim().email("Enter a valid email") });
export const performResetSchema = z.object({
  token: z.string().min(20),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const passwordResetService = {
  /**
   * Always resolves the same way so the endpoint cannot be used to discover
   * which email addresses have accounts.
   */
  async request(email: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
    if (!user || user.status !== "active") {
      logger.info("Password reset requested for unknown or inactive account", { email });
      return;
    }

    const ttlMinutes = env().PASSWORD_RESET_TTL_MINUTES;
    const token = randomBytes(32).toString("base64url");

    // Invalidate any outstanding tokens, then issue exactly one.
    await db
      .update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(and(eq(passwordResetTokens.userId, user.id), isNull(passwordResetTokens.usedAt)));
    await db.insert(passwordResetTokens).values({
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + ttlMinutes * 60_000),
    });

    notificationService.dispatch(
      emailTemplates.passwordReset(user.email, user.name, appUrl(`${ROUTES.resetPassword}?token=${token}`), ttlMinutes),
    );
  },

  async perform(token: string, password: string) {
    const tokenHash = hashToken(token);
    const [record] = await db
      .select()
      .from(passwordResetTokens)
      .where(and(eq(passwordResetTokens.tokenHash, tokenHash), isNull(passwordResetTokens.usedAt), gt(passwordResetTokens.expiresAt, new Date())))
      .limit(1);

    if (!record) throw Errors.rule("This reset link is invalid or has expired. Please request a new one.");
    // Constant-time confirmation that the stored hash matches the presented token.
    const stored = Buffer.from(record.tokenHash);
    const presented = Buffer.from(tokenHash);
    if (stored.length !== presented.length || !timingSafeEqual(stored, presented)) throw Errors.rule("This reset link is invalid.");

    await db.transaction(async (tx) => {
      await tx.update(users).set({ passwordHash: await passwordHasher.hash(password), updatedAt: new Date() }).where(eq(users.id, record.userId));
      await tx.update(passwordResetTokens).set({ usedAt: new Date() }).where(eq(passwordResetTokens.id, record.id));
      await auditService.record({ id: record.userId, name: "Account owner" }, "user.password_reset", { type: "user", id: record.userId }, {}, tx);
    });
  },

  /** Housekeeping for the worker: drop tokens that are expired or already used. */
  purgeSpent: () =>
    db.delete(passwordResetTokens).where(or(lt(passwordResetTokens.expiresAt, new Date()), isNotNull(passwordResetTokens.usedAt))),
};
