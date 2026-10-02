import "server-only";
import { cache } from "react";
import { passwordHasher } from "@/infrastructure/auth/password";
import { sessionStore } from "@/infrastructure/auth/session";
import { userRepository } from "@/infrastructure/persistence/drizzle/repositories";
import type { DbExecutor } from "@/db";
import { permissionsFor, type UserRole } from "@/shared/constants/permissions";
import { appUrl, notificationService } from "@/modules/notification";
import { emailTemplates } from "@/modules/notification/email-templates";
import { ROUTES } from "@/shared/constants/endpoints";
import { Errors } from "@/shared/errors";
import type { AccountInput, CurrentUser, LoginInput, SessionUserDTO } from "./contracts";

export function homeFor(role: UserRole) {
  if (role === "admin") return ROUTES.admin.dashboard;
  if (role === "vendor") return ROUTES.vendor.dashboard;
  return ROUTES.home;
}

export function toSessionDTO(user: CurrentUser): SessionUserDTO {
  const { id, name, email, role, adminRole } = user;
  return { id, name, email, role, adminRole, homeHref: homeFor(role) };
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

  /** Memoised per request so layouts, pages and guards share one lookup. */
  currentUser: cache(async (): Promise<CurrentUser | null> => {
    const session = await sessionStore.read();
    if (!session) return null;
    const user = await userRepository.findById(session.sub);
    if (!user || user.status !== "active" || user.sessionVersion !== session.version) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      adminRole: user.adminRole,
      permissions: permissionsFor(user),
    };
  }),
};
