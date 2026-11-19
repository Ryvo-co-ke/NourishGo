"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Store, UserRound } from "lucide-react";
import type { BusinessInput } from "@/modules/vendor/contracts";
import type { ImageRef } from "@/modules/media";
import { AccountFields, readAccount } from "@/components/auth/register-form";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/primitives";
import { ImageUploader } from "@/components/media/image-uploader";
import { BUSINESS_TYPES, BUSINESS_TYPE_LABEL } from "@/shared/constants/food";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";

const STEPS = [
  { title: "Your account", description: "Create your vendor login", Icon: UserRound },
  { title: "Your business", description: "Tell us about your kitchen", Icon: Store },
  { title: "Cover photo", description: "Show customers your business", Icon: ImagePlus },
] as const;

function BusinessFields({ initial }: { initial?: Partial<BusinessInput> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Business name"><Input name="businessName" required defaultValue={initial?.businessName} /></Field>
      <Field label="Business type">
        <Select name="businessType" defaultValue={initial?.businessType ?? "restaurant"}>
          {BUSINESS_TYPES.map((type) => <option key={type} value={type}>{BUSINESS_TYPE_LABEL[type]}</option>)}
        </Select>
      </Field>
      <Field label="Street address"><Input name="address" required defaultValue={initial?.address} placeholder="e.g. Ngong Road, Prestige Plaza" /></Field>
      <Field label="Neighbourhood"><Input name="neighborhood" required defaultValue={initial?.neighborhood} placeholder="e.g. Kilimani" /></Field>
      <Field label="City / County"><Input name="city" required defaultValue={initial?.city ?? "Nairobi"} /></Field>
      <Field label="Business phone"><Input name="phone_business" defaultValue={initial?.phone ?? ""} /></Field>
      <Field label="Food handler / health licence no." className="sm:col-span-2"><Input name="licenseNumber" defaultValue={initial?.licenseNumber ?? ""} /></Field>
      <Field label="About your business" className="sm:col-span-2">
        <Textarea name="description" defaultValue={initial?.description} placeholder="What do you make? What kind of surplus do you usually have?" />
      </Field>
    </div>
  );
}

/** Vendor application wizard and store-profile editor share the same business fields. */
export function BusinessForm({
  mode,
  initial,
  needsAccount = false,
  uploadsEnabled,
  account,
}: {
  mode: "apply" | "edit";
  initial?: Partial<BusinessInput>;
  needsAccount?: boolean;
  uploadsEnabled: boolean;
  account?: { name: string; email: string };
}) {
  const [cover, setCover] = useState<ImageRef | null>(initial?.coverUrl ? { url: initial.coverUrl, publicId: initial.coverPublicId ?? null } : null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);
  const [step, setStep] = useState(0);
  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    for (const index of [0, 1]) {
      const panel = panelRefs.current[index];
      if (!panel) continue;
      const invalid = Array.from(panel.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea"))
        .find((field) => !field.checkValidity());
      if (invalid) {
        setError(null);
        setStep(index);
        window.requestAnimationFrame(() => invalid.reportValidity());
        return;
      }
    }
    if (mode === "apply" && !cover) {
      setError("Upload a cover photo before submitting your application.");
      setStep(2);
      return;
    }

    const form = new FormData(formElement);
    const business = {
      businessName: form.get("businessName"),
      businessType: form.get("businessType"),
      description: form.get("description"),
      address: form.get("address"),
      neighborhood: form.get("neighborhood"),
      city: form.get("city"),
      phone: form.get("phone_business"),
      licenseNumber: form.get("licenseNumber"),
      coverUrl: cover?.url ?? "",
      coverPublicId: cover?.publicId ?? "",
    };
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      if (mode === "apply") {
        const result = await apiRequest<{ redirectTo: string }>(API.vendors.apply, "POST", {
          business,
          account: needsAccount && !accountCreated ? readAccount(form) : undefined,
        });
        window.location.href = result.redirectTo;
        return;
      }
      await apiRequest(API.vendors.me, "PUT", business);
      setSuccess("Store profile saved.");
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  const nextStep = async () => {
    const panel = panelRefs.current[step];
    if (!panel) return;
    const fields = Array.from(panel.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea"));
    const invalid = fields.find((field) => !field.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    if (step === 0 && needsAccount && !accountCreated) {
      setBusy(true);
      setError(null);
      try {
        await apiRequest<{ id: string; redirectTo: string }>(API.auth.register, "POST", readAccount(new FormData(panel.closest("form")!)));
        setAccountCreated(true);
      } catch (e) {
        const message = (e as Error).message;
        setError(message.includes("already exists") ? "An account with this email already exists. Sign in to continue." : message);
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    if (step === 2 && !cover) {
      setError(uploadsEnabled ? "Upload a cover photo to continue." : "Photo uploads are currently unavailable. Please contact support.");
      return;
    }
    setError(null);
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  if (mode === "edit") {
    return (
      <form onSubmit={submit} className="space-y-6">
        <BusinessFields initial={initial} />
        <div>
          <p className="mb-2 text-[13px] font-bold text-stone-700">Cover photo</p>
          {cover && <div className="relative mb-3 h-32 w-56 overflow-hidden rounded-xl bg-sand"><Image src={cover.url} alt="Cover" fill sizes="224px" className="object-cover" /></div>}
          <ImageUploader target="vendors" enabled={uploadsEnabled} onUploaded={setCover} />
        </div>
        <FormMessage error={error} success={success} />
        <button type="submit" disabled={busy} className={buttonClass("primary", "lg")}>{busy ? "Saving…" : "Save profile"}</button>
      </form>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Application steps">
        {STEPS.map(({ title, Icon }, index) => {
          const complete = index < step;
          const active = index === step;
          return (
            <li key={title} aria-current={active ? "step" : undefined} className="min-w-0">
              <div className={`flex h-9 w-9 items-center justify-center rounded-full border ${complete || active ? "border-brand-700 bg-brand-700 text-white" : "border-stone-200 bg-white text-stone-400"}`}>
                {complete ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </div>
              <p className={`mt-2 truncate text-[11px] font-extrabold sm:text-xs ${active ? "text-brand-800" : "text-stone-500"}`}>{title}</p>
              <div className={`mt-2 h-1 rounded-full ${complete || active ? "bg-brand-600" : "bg-stone-100"}`} />
            </li>
          );
        })}
      </ol>

      <div ref={(node) => { panelRefs.current[0] = node; }} className={step === 0 ? "space-y-4" : "hidden"}>
        <div>
          <h3 className="text-lg font-extrabold text-ink">Let&apos;s set up your account</h3>
          <p className="mt-1 text-sm text-stone-500">Use these details to manage your NourishGo store.</p>
        </div>
        {needsAccount ? (
          <>
            <AccountFields />
            {accountCreated ? (
              <p className="rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs font-semibold text-brand-800">Your account is ready. Continue setting up your business.</p>
            ) : (
              <p className="text-sm text-stone-600">
                Already have an account?{" "}
                <Link href={`${ROUTES.vendor.login}?next=${encodeURIComponent(ROUTES.becomeVendor)}`} className="font-semibold text-brand-700 hover:underline">
                  Sign in
                </Link>
              </p>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
            <p className="text-sm font-extrabold text-ink">{account?.name}</p>
            <p className="mt-1 text-sm text-stone-500">{account?.email}</p>
            <p className="mt-3 text-xs text-stone-500">Your application will be linked to your signed-in account.</p>
          </div>
        )}
      </div>

      <div ref={(node) => { panelRefs.current[1] = node; }} className={step === 1 ? "space-y-4" : "hidden"}>
        <div>
          <h3 className="text-lg font-extrabold text-ink">Tell us about your business</h3>
          <p className="mt-1 text-sm text-stone-500">These details help our team verify your store.</p>
        </div>
        <BusinessFields initial={initial} />
      </div>

      <div ref={(node) => { panelRefs.current[2] = node; }} className={step === 2 ? "space-y-4" : "hidden"}>
        <div>
          <h3 className="text-lg font-extrabold text-ink">Add a cover photo</h3>
          <p className="mt-1 text-sm text-stone-500">Choose a clear photo of your business or food. This is what customers will see.</p>
        </div>
        <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-4">
          {cover ? (
            <div className="relative mb-4 aspect-[16/9] overflow-hidden rounded-xl bg-sand">
              <Image src={cover.url} alt="Business cover photo preview" fill sizes="(max-width: 640px) 100vw, 520px" className="object-cover" />
            </div>
          ) : (
            <div className="mb-4 grid aspect-[16/9] place-items-center rounded-xl bg-white text-stone-400">
              <div className="text-center">
                <ImagePlus className="mx-auto h-8 w-8" />
                <p className="mt-2 text-sm font-semibold">Your photo preview will appear here</p>
              </div>
            </div>
          )}
          {uploadsEnabled ? (
            <ImageUploader target="vendors" enabled onUploaded={(image) => { setCover(image); setError(null); }} allowUrl={false} />
          ) : (
            <p className="text-sm font-semibold text-amber-700">Photo uploads are unavailable right now. Please contact support to complete your application.</p>
          )}
          <p className="mt-3 text-xs text-stone-500">A cover photo is required. JPG, PNG, or WebP works best.</p>
        </div>
      </div>

      <FormMessage error={error} />
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {step > 0 ? (
          <button type="button" onClick={() => { setError(null); setStep((current) => current - 1); }} disabled={busy} className={buttonClass("outline", "lg")}>
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        ) : <span />}
        {step < STEPS.length - 1 ? (
          <button type="button" onClick={() => void nextStep()} disabled={busy} className={buttonClass("primary", "lg")}>
            {busy ? "Creating account…" : <>Continue <ArrowRight className="h-4 w-4" /></>}
          </button>
        ) : (
          <button type="submit" disabled={busy || !uploadsEnabled} className={buttonClass("primary", "lg")}>
            {busy ? "Submitting…" : "Submit application"} <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </form>
  );
}
