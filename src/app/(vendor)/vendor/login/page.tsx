import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { authService, homeFor } from "@/modules/auth";

export const metadata: Metadata = { title: "Vendor sign in" };

export default async function VendorLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await authService.currentUser();
  if (user) redirect(homeFor(user.role));
  const { next } = await searchParams;
  return (
    <AuthCard audience="vendor" eyebrow="Vendor portal" title="Welcome back, partner" subtitle="Manage listings, verify pickups and track your sales.">
      <LoginForm next={next} showRegister={false} hint="Demo vendor: mamaoliech@vendors.co.ke · Vendor@12345" />
    </AuthCard>
  );
}
