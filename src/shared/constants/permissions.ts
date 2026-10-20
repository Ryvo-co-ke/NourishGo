/**
 * Role-based access control. One users table, one role per account,
 * plus an optional admin sub-role. Every capability is a permission;
 * UI and API both ask "can this user do X?" instead of "is this user Y?".
 * Kept free of path aliases because the Drizzle schema imports it.
 */
export const USER_ROLES = ["consumer", "vendor", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ADMIN_ROLES = [
  "super_admin",
  "operations_admin",
  "finance_admin",
  "content_moderator",
] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_ROLE_LABEL: Record<AdminRole, string> = {
  super_admin: "Super admin",
  operations_admin: "Operations admin",
  finance_admin: "Finance admin",
  content_moderator: "Content moderator",
};

export const PERMISSIONS = {
  reserveFood: "reservation:create",
  manageOwnListings: "listing:manage_own",
  verifyPickup: "reservation:verify_pickup",
  viewOwnSales: "vendor:view_sales",
  viewAdminDashboard: "admin:dashboard",
  reviewVendors: "vendor:review",
  reviewDonors: "donor:review",
  moderateListings: "listing:moderate",
  viewReservations: "reservation:view_all",
  viewPayments: "payment:view_all",
  manageUsers: "user:manage",
  viewAudit: "audit:view",
  runSystemTasks: "system:run",
} as const;
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const P = PERMISSIONS;
const ALL = Object.values(P) as Permission[];

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  consumer: [P.reserveFood],
  vendor: [P.reserveFood, P.manageOwnListings, P.verifyPickup, P.viewOwnSales],
  admin: [P.viewAdminDashboard],
};

export const ADMIN_ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  super_admin: ALL,
  operations_admin: [P.reviewVendors, P.reviewDonors, P.moderateListings, P.viewReservations, P.manageUsers],
  finance_admin: [P.viewPayments, P.viewReservations, P.viewAudit],
  content_moderator: [P.moderateListings],
};

export interface AccessSubject {
  role: UserRole;
  adminRole: AdminRole | null;
}

export function permissionsFor(subject: AccessSubject): Set<Permission> {
  const granted = new Set<Permission>(ROLE_PERMISSIONS[subject.role]);
  if (subject.role === "admin" && subject.adminRole) {
    for (const permission of ADMIN_ROLE_PERMISSIONS[subject.adminRole]) granted.add(permission);
  }
  return granted;
}

export function can(subject: AccessSubject, permission: Permission): boolean {
  return permissionsFor(subject).has(permission);
}
