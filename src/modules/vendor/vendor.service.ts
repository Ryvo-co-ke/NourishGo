import "server-only";
import { db } from "@/db";
import { sessionStore } from "@/infrastructure/auth/session";
import {
  notificationRepository,
  userRepository,
  vendorRepository,
} from "@/infrastructure/persistence/drizzle/repositories";
import { assertTransition } from "@/domain/shared/domain-error";
import { DECISION_TARGET, VENDOR_TRANSITIONS, type VendorStatus } from "@/domain/vendor/vendor-status";
import { authService, type CurrentUser } from "@/modules/auth";
import { auditService } from "@/modules/audit";
import { adminAlertRecipients, appUrl, notificationService } from "@/modules/notification";
import { emailTemplates } from "@/modules/notification/email-templates";
import { ROUTES } from "@/shared/constants/endpoints";
import { Errors } from "@/shared/errors";
import { slugify, uniqueSuffix } from "@/shared/utils";
import type { BusinessInput, VendorApplicationInput, VendorDecisionInput } from "./contracts";

function businessFields(input: BusinessInput) {
  return {
    businessName: input.businessName,
    businessType: input.businessType,
    description: input.description,
    address: input.address,
    neighborhood: input.neighborhood,
    city: input.city,
    phone: input.phone || null,
    licenseNumber: input.licenseNumber || null,
    coverUrl: input.coverUrl || null,
    coverPublicId: input.coverPublicId || null,
  };
}

export const vendorService = {
  getForUser: (userId: string) => vendorRepository.findByUserId(userId),
  list: (status?: VendorStatus, q?: string) => vendorRepository.list(status, q),

  /** Signed-in consumers apply directly; visitors create their account in the same step. */
  async apply(current: CurrentUser | null, input: VendorApplicationInput) {
    if (current?.role === "admin") throw Errors.rule("Admin accounts cannot apply as vendors.");
    if (!current && !input.account) throw Errors.validation("Account details are required.");
    if (current && (await vendorRepository.findByUserId(current.id))) {
      throw Errors.conflict("You have already submitted a vendor application.");
    }

    const vendor = await db.transaction(async (tx) => {
      const userId = current
        ? current.id
        : (await authService.createAccount(input.account!, "vendor", tx)).id;
      if (current) await userRepository.update(current.id, { role: "vendor" }, tx);
      const created = await vendorRepository.create(
        {
          ...businessFields(input.business),
          userId,
          slug: `${slugify(input.business.businessName)}-${uniqueSuffix(4)}`,
          status: "pending",
        },
        tx,
      );
      await auditService.record(
        { id: userId, name: input.business.businessName },
        "vendor.applied",
        { type: "vendor", id: created.id },
        {},
        tx,
      );
      return created;
    });

    if (!current) await sessionStore.create(vendor.userId, 0);

    const ownerEmail = current?.email ?? input.account!.email;
    notificationService.dispatch(emailTemplates.vendorApplicationReceived(ownerEmail, vendor.businessName));
    const admins = adminAlertRecipients();
    if (admins.length) {
      notificationService.dispatch(emailTemplates.adminNewVendorAlert(admins, vendor.businessName, ownerEmail, appUrl(`${ROUTES.admin.vendors}?status=pending`)));
    }
    return vendor;
  },

  async updateProfile(current: CurrentUser, input: BusinessInput) {
    const vendor = await vendorRepository.findByUserId(current.id);
    if (!vendor) throw Errors.notFound("Vendor profile");
    return vendorRepository.update(vendor.id, businessFields(input));
  },

  async decide(admin: CurrentUser, vendorId: string, input: VendorDecisionInput) {
    const vendor = await vendorRepository.findById(vendorId);
    if (!vendor) throw Errors.notFound("Vendor");
    const target = DECISION_TARGET[input.decision];
    assertTransition(VENDOR_TRANSITIONS, vendor.status, target, "Vendor");
    if ((input.decision === "reject" || input.decision === "suspend") && !input.reason) {
      throw Errors.validation("Please give a reason so the vendor knows what to fix.");
    }

    return db.transaction(async (tx) => {
      const updated = await vendorRepository.update(
        vendor.id,
        {
          status: target,
          statusReason: input.reason ?? null,
          approvedAt: target === "approved" ? new Date() : vendor.approvedAt,
          strikes: input.decision === "reinstate" ? 0 : vendor.strikes,
        },
        tx,
      );
      await auditService.record(admin, `vendor.${input.decision}`, { type: "vendor", id: vendor.id }, { reason: input.reason ?? null, from: vendor.status, to: target }, tx);
      await notificationRepository.create(
        {
          userId: vendor.userId,
          title: target === "approved" ? "Your store is live on NourishGo 🎉" : `Store status: ${target}`,
          body: input.reason ?? "You can now publish rescue listings.",
          href: ROUTES.vendor.dashboard,
        },
        tx,
      );
      const owner = await userRepository.findById(vendor.userId);
      if (owner) notificationService.dispatch(decisionEmail(input.decision, owner.email, vendor.businessName, input.reason ?? ""));
      return updated;
    });
  },

  async setVerified(admin: CurrentUser, vendorId: string, verified: boolean) {
    const vendor = await vendorRepository.findById(vendorId);
    if (!vendor) throw Errors.notFound("Vendor");
    if (verified && vendor.status !== "approved") {
      throw Errors.rule("Only approved vendors can receive the verified badge.");
    }
    if (vendor.isVerified === verified) return vendor;

    return db.transaction(async (tx) => {
      const updated = await vendorRepository.update(vendor.id, { isVerified: verified }, tx);
      await auditService.record(
        admin,
        verified ? "vendor.verified" : "vendor.verification_removed",
        { type: "vendor", id: vendor.id },
        { businessName: vendor.businessName },
        tx,
      );
      return updated;
    });
  },
};

/** Which email a vendor gets for each decision. */
function decisionEmail(decision: VendorDecisionInput["decision"], to: string, businessName: string, reason: string) {
  const dashboard = appUrl(ROUTES.vendor.dashboard);
  switch (decision) {
    case "approve":
      return emailTemplates.vendorApproved(to, businessName, dashboard);
    case "reject":
      return emailTemplates.vendorRejected(to, businessName, reason, appUrl(ROUTES.becomeVendor));
    case "suspend":
      return emailTemplates.vendorSuspended(to, businessName, reason);
    case "reinstate":
      return emailTemplates.vendorReinstated(to, businessName, dashboard);
  }
}
