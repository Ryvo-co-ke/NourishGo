import { z } from "zod";
import type { AdminRole, Permission, UserRole } from "@/shared/constants/permissions";

export const accountSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().max(32).optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export type AccountInput = z.infer<typeof accountSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  adminRole: AdminRole | null;
  permissions: Set<Permission>;
}

/** Serializable version for client components. */
export interface SessionUserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  adminRole: AdminRole | null;
  homeHref: string;
}
