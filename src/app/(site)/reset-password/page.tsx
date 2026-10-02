import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-forms";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthCard
      eyebrow="Account recovery"
      title="Choose a new password"
      subtitle="Pick something you haven't used anywhere else."
    >
      <ResetPasswordForm token={token ?? ""} />
    </AuthCard>
  );
}
