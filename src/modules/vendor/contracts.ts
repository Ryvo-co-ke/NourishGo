import { z } from "zod";
import { BUSINESS_TYPES } from "@/shared/constants/food";
import { accountSchema } from "@/modules/auth/contracts";

export const businessSchema = z.object({
  businessName: z.string().trim().min(2).max(140),
  businessType: z.enum(BUSINESS_TYPES),
  description: z.string().trim().max(1000).default(""),
  address: z.string().trim().min(3).max(200),
  neighborhood: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80).default("Nairobi"),
  phone: z.string().trim().max(32).optional().or(z.literal("")),
  licenseNumber: z.string().trim().max(80).optional().or(z.literal("")),
  coverUrl: z.string().url().optional().or(z.literal("")),
  coverPublicId: z.string().optional().or(z.literal("")),
});

export const vendorApplicationSchema = z.object({
  account: accountSchema.optional(),
  business: businessSchema,
});

export const vendorDecisionSchema = z.object({
  decision: z.enum(["approve", "reject", "suspend", "reinstate"]),
  reason: z.string().trim().max(500).optional(),
});
export const vendorVerificationSchema = z.object({
  verified: z.boolean(),
});

export type BusinessInput = z.infer<typeof businessSchema>;
export type VendorApplicationInput = z.infer<typeof vendorApplicationSchema>;
export type VendorDecisionInput = z.infer<typeof vendorDecisionSchema>;
