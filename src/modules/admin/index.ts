import "server-only";
import { z } from "zod";
import {
  listingRepository,
  statsRepository,
  userRepository,
  vendorRepository,
} from "@/infrastructure/persistence/drizzle/repositories";
import type { CurrentUser } from "@/modules/auth";
import { auditService } from "@/modules/audit";
import { impactService } from "@/modules/impact";
import { Errors } from "@/shared/errors";

export const userStatusSchema = z.object({ status: z.enum(["active", "suspended"]) });

function toMap<T extends { total: number }>(rows: T[], key: keyof T): Record<string, number> {
  return Object.fromEntries(rows.map((row) => [String(row[key]), Number(row.total)]));
}

export const adminService = {
  async dashboard() {
    const [users, vendors, listings, reservations, revenueCents, revenueByDay, impact] = await Promise.all([
      userRepository.countByRole(),
      vendorRepository.countByStatus(),
      listingRepository.countByStatus(),
      statsRepository.reservationsByStatus(),
      statsRepository.successfulRevenue(),
      statsRepository.revenueByDay(14),
      impactService.platform(),
    ]);
    return {
      users: toMap(users, "role"),
      vendors: toMap(vendors, "status"),
      listings: toMap(listings, "status"),
      reservations: toMap(reservations, "status"),
      revenueCents,
      revenueByDay,
      impact,
    };
  },

  listUsers: userRepository.list,

  async setUserStatus(admin: CurrentUser, userId: string, status: "active" | "suspended") {
    if (admin.id === userId) throw Errors.rule("You cannot change your own account status.");
    const target = await userRepository.findById(userId);
    if (!target) throw Errors.notFound("User");
    if (target.archivedAt) throw Errors.rule("Archived accounts cannot be reactivated or suspended.");
    if (target.adminRole === "super_admin" && admin.adminRole !== "super_admin") {
      throw Errors.forbidden("Only a super admin can change another super admin.");
    }
    await userRepository.update(userId, { status });
    await auditService.record(admin, `user.${status === "active" ? "reactivated" : "suspended"}`, { type: "user", id: userId }, { email: target.email });
  },
};
