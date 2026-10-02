import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { authService, homeFor } from "@/modules/auth";

export const metadata: Metadata = { title: "Admin sign in" };

export default async function AdminLoginPage() {
  const user = await authService.currentUser();
  if (user) redirect(homeFor(user.role));
  return (
    <AuthCard
      audience="admin"
      eyebrow="Admin console"
      title="Operations sign in"
      subtitle="Authorised NourishGo staff only."
      footer="Super admin credentials come from SUPER_ADMIN_EMAIL / SUPER_ADMIN_PASSWORD in your .env file."
    >
      <LoginForm showRegister={false} hint="Demo moderator: moderator@nourishgo.co.ke · Admin@12345" />
    </AuthCard>
  );
}
