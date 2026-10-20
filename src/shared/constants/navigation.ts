import { PERMISSIONS, type Permission } from "./permissions";
import { ROUTES } from "./endpoints";

/**
 * One navigation catalogue shared by every dashboard. Items are filtered
 * by permission, so a vendor, a moderator and a super admin all use the
 * same sidebar component with different entries.
 */
export type NavIcon =
  | "dashboard"
  | "listings"
  | "plus"
  | "orders"
  | "scan"
  | "store"
  | "vendors"
  | "donors"
  | "shield"
  | "flag"
  | "calendar"
  | "wallet"
  | "users"
  | "audit"
  | "settings";

export interface NavItem {
  label: string;
  href: string;
  icon: NavIcon;
  permission: Permission;
  exact?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const VENDOR_NAV: NavSection[] = [
  {
    title: "Kitchen",
    items: [
      { label: "Overview", href: ROUTES.vendor.dashboard, icon: "dashboard", permission: PERMISSIONS.viewOwnSales, exact: true },
      { label: "My listings", href: ROUTES.vendor.listings, icon: "listings", permission: PERMISSIONS.manageOwnListings, exact: true },
      { label: "New listing", href: ROUTES.vendor.newListing, icon: "plus", permission: PERMISSIONS.manageOwnListings },
      { label: "Orders", href: ROUTES.vendor.orders, icon: "orders", permission: PERMISSIONS.viewOwnSales },
      { label: "Verify pickup", href: ROUTES.vendor.scan, icon: "scan", permission: PERMISSIONS.verifyPickup },
      { label: "Store profile", href: ROUTES.vendor.profile, icon: "store", permission: PERMISSIONS.manageOwnListings },
    ],
  },
];

export const ADMIN_NAV: NavSection[] = [
  {
    title: "Manage",
    items: [
      { label: "Dashboard", href: ROUTES.admin.dashboard, icon: "dashboard", permission: PERMISSIONS.viewAdminDashboard, exact: true },
      { label: "Vendors", href: ROUTES.admin.vendors, icon: "vendors", permission: PERMISSIONS.reviewVendors },
      { label: "Donor requests", href: ROUTES.admin.donors, icon: "donors", permission: PERMISSIONS.reviewDonors },
      { label: "Food listings", href: ROUTES.admin.listings, icon: "listings", permission: PERMISSIONS.moderateListings },
      { label: "Moderation queue", href: ROUTES.admin.moderation, icon: "flag", permission: PERMISSIONS.moderateListings },
      { label: "Reservations", href: ROUTES.admin.reservations, icon: "calendar", permission: PERMISSIONS.viewReservations },
      { label: "Payments", href: ROUTES.admin.payments, icon: "wallet", permission: PERMISSIONS.viewPayments },
      { label: "Users", href: ROUTES.admin.users, icon: "users", permission: PERMISSIONS.manageUsers },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Audit log", href: ROUTES.admin.audit, icon: "audit", permission: PERMISSIONS.viewAudit },
      { label: "System tasks", href: ROUTES.admin.system, icon: "settings", permission: PERMISSIONS.runSystemTasks },
    ],
  },
];

export function filterNav(sections: NavSection[], granted: Set<Permission>): NavSection[] {
  return sections
    .map((section) => ({ ...section, items: section.items.filter((item) => granted.has(item.permission)) }))
    .filter((section) => section.items.length > 0);
}
