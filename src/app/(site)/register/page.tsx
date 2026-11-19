import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { authService, homeFor } from "@/modules/auth";
import { ROUTES } from "@/shared/constants/endpoints";
import { safeRedirectPath } from "@/shared/utils";

export const metadata: Metadata = { title: "Create account", robots: { index: false, follow: true, noarchive: true } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await authService.currentUser();
  if (user) redirect(homeFor(user.role));
  const { next } = await searchParams;
  const query = new URLSearchParams({ auth: "register" });
  const safeNext = safeRedirectPath(next);
  if (safeNext !== "/") query.set("next", safeNext);
  redirect(`${ROUTES.home}?${query.toString()}`);
}
