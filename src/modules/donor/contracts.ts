import { z } from "zod";

export const donorApplicationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  organization: z.string().trim().max(160).optional().default(""),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(32),
  donationType: z.enum(["surplus_food", "funding", "other"]),
  city: z.string().trim().min(2).max(80),
  details: z.string().trim().min(10).max(2000),
});

export type DonorApplicationInput = z.infer<typeof donorApplicationSchema>;
