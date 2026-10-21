import "server-only";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, notifications, passwordResetTokens, users } from "@/db/schema";
import { passwordHasher } from "@/infrastructure/auth/password";
import { sessionStore } from "@/infrastructure/auth/session";
import { userRepository } from "@/infrastructure/persistence/drizzle/repositories";
import type { DbExecutor } from "@/db";
import { mediaService } from "@/modules/media";
import { auditService } from "@/modules/audit";
import { logger } from "@/shared/logger";
import { permissionsFor, type UserRole } from "@/shared/constants/permissions";
import { appUrl, notificationService } from "@/modules/notification";
import { emailTemplates } from "@/modules/notification/email-templates";
import { ROUTES } from "@/shared/constants/endpoints";
import { Errors } from "@/shared/errors";
import type { AccountInput, CurrentUser, LoginInput, ProfileUpdateInput, SessionUserDTO } from "./contracts";

export function homeFor(role: UserRole) {
  if (role === "admin") return ROUTES.admin.dashboard;
  if (role === "vendor") return ROUTES.vendor.dashboard;
  return ROUTES.home;
}

export function toSessionDTO(user: CurrentUser): SessionUserDTO {
  const { id, name, email, avatarUrl, role, adminRole } = user;
  return { id, name, email, avatarUrl, role, adminRole, homeHref: homeFor(role) };
}

export const authService = {
  async createAccount(input: AccountInput, role: UserRole = "consumer", executor?: DbExecutor) {
    const existing = await userRepository.findByEmail(input.email, executor);
    if (existing) throw Errors.conflict("An account with this email already exists.");
    return userRepository.create(
      {
        name: input.name,
        email: input.email,
        phone: input.phone || null,
        passwordHash: await passwordHasher.hash(input.password),
        role,
      },
      executor,
    );
  },

  async register(input: AccountInput) {
    const user = await authService.createAccount(input);
    await sessionStore.create(user.id, user.sessionVersion);
    notificationService.dispatch(emailTemplates.welcome(user.email, user.name, appUrl(ROUTES.explore)));
    return user;
  },

  async login(input: LoginInput) {
    const user = await userRepository.findByEmail(input.email);
    const valid = user ? await passwordHasher.verify(input.password, user.passwordHash) : false;
    if (!user || !valid) throw Errors.unauthenticated("Incorrect email or password.");
    if (user.status === "suspended") throw Errors.forbidden("This account is suspended. Contact support.");
    await userRepository.update(user.id, { lastLoginAt: new Date() });
    await sessionStore.create(user.id, user.sessionVersion);
    return user;
  },

  async logout() {
    const session = await sessionStore.read();
    if (session) await userRepository.incrementSessionVersion(session.sub).catch(() => null);
    await sessionStore.destroy();
  },

  async updateOwnProfile(current: CurrentUser, input: ProfileUpdateInput) {
    if (current.role !== "consumer") throw Errors.forbidden("Only consumer accounts can edit this profile.");
    if (input.avatar && !mediaService.ownsUpload(current.id, "avatars", input.avatar.publicId)) {
      throw Errors.validation("The uploaded profile photo does not belong to your account.");
    }
    const previous = input.avatar ? await userRepository.findProfileById(current.id) : null;
    const updated = await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(users)
        .set({
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.phone !== undefined ? { phone: input.phone || null } : {}),
          ...(input.avatar ? { avatarUrl: input.avatar.url, avatarPublicId: input.avatar.publicId } : {}),
          updatedAt: new Date(),
        })
        .where(and(eq(users.id, current.id), eq(users.role, "consumer"), isNull(users.archivedAt)))
        .returning({ name: users.name, email: users.email, phone: users.phone, avatarUrl: users.avatarUrl });
      if (!updated) throw Errors.notFound("Account");
      await auditService.record(
        { id: current.id, name: current.name, email: current.email },
        "account.profile_updated",
        { type: "user", id: current.id },
        { changedFields: Object.keys(input) },
        tx,
      );
      return updated;
    });
    if (previous?.avatarPublicId && input.avatar && previous.avatarPublicId !== input.avatar.publicId) {
      try {
        await mediaService.destroy(previous.avatarPublicId);
      } catch (error) {
        logger.warn("Previous consumer avatar could not be removed from Cloudinary", {
          userId: current.id,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }
    return updated;
  },

  async deleteOwnAccount(current: CurrentUser) {
    if (current.role !== "consumer") throw Errors.forbidden("Only consumer accounts can be deleted here.");
    const profile = await userRepository.findProfileById(current.id);
    if (!profile) throw Errors.notFound("Account");
    const replacementPasswordHash = await passwordHasher.hash(randomBytes(32).toString("hex"));

    await db.transaction(async (tx) => {
      const [deleted] = await tx
        .update(users)
        .set({
          name: "Deleted user",
          email: `deleted+${current.id}@deleted.invalid`,
          avatarUrl: null,
          avatarPublicId: null,
          phone: null,
          passwordHash: replacementPasswordHash,
          lastLoginAt: null,
          archivedAt: new Date(),
          sessionVersion: sql`${users.sessionVersion} + 1`,
          updatedAt: new Date(),
        })
        .where(and(eq(users.id, current.id), eq(users.role, "consumer"), isNull(users.archivedAt)))
        .returning({ id: users.id });
      if (!deleted) throw Errors.notFound("Account");
      await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, current.id));
      await tx.delete(notifications).where(eq(notifications.userId, current.id));
      await tx
        .update(auditLogs)
        .set({ actorLabel: "Deleted consumer" })
        .where(eq(auditLogs.actorId, current.id));
      await auditService.record(
        { id: current.id, name: "Deleted consumer" },
        "account.deleted",
        { type: "user", id: current.id },
        { profileDataRemoved: true },
        tx,
      );
    });
    await sessionStore.destroy();

    if (profile.avatarPublicId) {
      try {
        await mediaService.destroy(profile.avatarPublicId);
      } catch (error) {
        logger.warn("Deleted consumer avatar could not be removed from Cloudinary", {
          userId: current.id,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }
  },

  /** Memoised per request so layouts, pages and guards share one lookup. */
  currentUser: cache(async (): Promise<CurrentUser | null> => {
    const session = await sessionStore.read();
    if (!session) return null;
    const user = await userRepository.findById(session.sub);
    if (!user || user.archivedAt || user.status !== "active" || user.sessionVersion !== session.version) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      phone: user.phone,
      role: user.role,
      adminRole: user.adminRole,
      permissions: permissionsFor(user),
    };
  }),
};
