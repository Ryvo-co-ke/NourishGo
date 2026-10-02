export const VENDOR_STATUSES = ["pending", "approved", "rejected", "suspended"] as const;
export type VendorStatus = (typeof VENDOR_STATUSES)[number];

export const VENDOR_TRANSITIONS: Record<VendorStatus, readonly VendorStatus[]> = {
  pending: ["approved", "rejected"],
  approved: ["suspended"],
  rejected: ["pending", "approved"],
  suspended: ["approved"],
};

export type VendorDecision = "approve" | "reject" | "suspend" | "reinstate";

export const DECISION_TARGET: Record<VendorDecision, VendorStatus> = {
  approve: "approved",
  reject: "rejected",
  suspend: "suspended",
  reinstate: "approved",
};

/** Three strikes and a vendor is automatically suspended. */
export const MAX_VENDOR_STRIKES = 3;
