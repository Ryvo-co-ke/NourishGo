"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { ForgotPasswordForm } from "@/components/auth/reset-forms";
import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";
import { BRAND } from "@/shared/constants/branding";
import { ROUTES } from "@/shared/constants/endpoints";

export type UserAuthMode = "login" | "register" | "forgot";

export function UserAuthModal({
  mode,
  next,
  onClose,
  onChangeMode,
}: {
  mode: UserAuthMode | null;
  next?: string;
  onClose: () => void;
  onChangeMode: (mode: UserAuthMode) => void;
}) {
  useEffect(() => {
    if (!mode) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [mode, onClose]);

  if (!mode) return null;

  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const title = isLogin ? "Welcome back" : isRegister ? "Create account" : "Reset your password";
  const subtitle = isLogin
    ? `Sign in to your ${BRAND.name} account`
    : isRegister
      ? `Join ${BRAND.name} and rescue good food for less`
      : "Enter your email and we'll send you a link to set a new password.";

  return (
    <div
      className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-auth-title"
        className="relative my-auto w-full max-w-md rounded-[30px] border border-stone-200 bg-white p-6 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign-in dialog"
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-stone-200 text-stone-500 transition hover:bg-stone-100"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="space-y-3 pr-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
            {isLogin ? "Welcome to NourishGo" : isRegister ? "Join the movement" : "Account recovery"}
          </p>
          <h2 id="user-auth-title" className="text-3xl font-semibold tracking-tight text-ink">{title}</h2>
          <p className="text-sm leading-6 text-stone-500">{subtitle}</p>
        </div>

        <div className="mt-7">
          {isLogin ? (
            <LoginForm next={next} showRegister={false} onForgotPassword={() => onChangeMode("forgot")} />
          ) : isRegister ? (
            <RegisterForm showLogin={false} next={next} />
          ) : (
            <ForgotPasswordForm onBack={() => onChangeMode("login")} />
          )}
        </div>

        {(isLogin || isRegister) && (
          <p className="mt-6 border-t border-stone-100 pt-5 text-center text-sm text-stone-500">
            {isLogin ? "New to NourishGo?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => onChangeMode(isLogin ? "register" : "login")}
              className="font-semibold text-brand-700 hover:underline"
            >
              {isLogin ? "Create an account" : "Sign in"}
            </button>
          </p>
        )}
        {(isLogin || isRegister) && (
          <p className="mt-4 text-center text-[11.5px] leading-5 text-stone-400">
            {isRegister ? "By creating an account, you agree to our " : "Review our "}
            <Link href={ROUTES.terms} onClick={onClose} className="font-semibold text-brand-700 hover:underline">Terms of Service</Link>
            {" "}and{" "}
            <Link href={ROUTES.privacy} onClick={onClose} className="font-semibold text-brand-700 hover:underline">Privacy Policy</Link>.
          </p>
        )}
      </section>
    </div>
  );
}
