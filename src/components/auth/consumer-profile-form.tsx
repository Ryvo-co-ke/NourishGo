"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { ActionButton } from "@/components/shared/action-button";
import { ImageUploader } from "@/components/media/image-uploader";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { buttonClass, Card } from "@/components/ui/primitives";
import type { ImageRef } from "@/modules/media";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";
import { initials } from "@/shared/utils";

export function ConsumerProfileForm({
  name,
  email,
  phone,
  avatarUrl,
  uploadsEnabled,
}: {
  name: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  uploadsEnabled: boolean;
}) {
  const router = useRouter();
  const [avatar, setAvatar] = useState(avatarUrl);
  const [avatarSuccess, setAvatarSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const saveAvatar = async (image: ImageRef) => {
    if (!image.publicId) throw new Error("Cloudinary did not return a photo identifier. Please try another image.");
    setAvatarSuccess(false);
    await apiRequest(API.account.me, "PATCH", {
      avatar: { url: image.url, publicId: image.publicId },
    });
    setAvatar(image.url);
    setAvatarSuccess(true);
    router.refresh();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      await apiRequest(API.account.me, "PATCH", {
        name: form.get("name"),
        phone: form.get("phone"),
      });
      setSuccess("Your profile details have been saved.");
      router.refresh();
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <Card className="flex flex-col items-center text-center">
        <div className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-full border-4 border-brand-100 bg-brand-50 text-2xl font-extrabold text-brand-700">
          {avatar ? (
            <Image src={avatar} alt={`${name}'s profile photo`} fill sizes="112px" className="object-cover" />
          ) : (
            initials(name)
          )}
        </div>
        <h2 className="mt-4 max-w-full truncate text-xl font-bold text-ink">{name}</h2>
        <p className="mt-1 max-w-full truncate text-sm text-stone-500">{email}</p>
        <div className="mt-5 flex flex-col items-center gap-2">
          <ImageUploader
            target="avatars"
            enabled={uploadsEnabled}
            allowUrl={false}
            onUploaded={saveAvatar}
          />
          {avatarSuccess && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
              <Check className="h-4 w-4" aria-hidden="true" /> Photo updated
            </span>
          )}
          {!uploadsEnabled && <p className="text-xs text-stone-500">Photo uploads are unavailable.</p>}
          <p className="text-xs text-stone-400">JPG, PNG or WebP</p>
        </div>
      </Card>

      <Card className="p-0">
        <div className="border-b border-stone-100 bg-brand-50 px-5 py-4 sm:px-6">
          <h3 className="text-base font-bold text-ink">Personal details</h3>
          <p className="mt-1 text-sm text-stone-500">Update your profile details.</p>
        </div>
        <form onSubmit={submit} className="space-y-4 p-5 sm:p-6">
          <Field label="Full name">
            <Input name="name" required minLength={2} maxLength={120} defaultValue={name} autoComplete="name" />
          </Field>
          <Field label="Email address" hint="Your sign-in email cannot be changed.">
            <Input value={email} readOnly aria-readonly="true" className="bg-stone-50 text-stone-500" />
          </Field>
          <Field label="Phone number">
            <Input name="phone" type="tel" maxLength={32} defaultValue={phone ?? ""} autoComplete="tel" placeholder="Add a contact number" />
          </Field>
          <FormMessage error={error} success={success} />
          <button type="submit" disabled={busy} className={buttonClass("primary")}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </form>
      </Card>

      <Card className="border-red-100 bg-red-50/40 p-4 sm:col-span-2 sm:p-5 lg:col-span-2">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-sm font-bold text-ink">Delete account</h3>
          <ActionButton
            endpoint={API.account.me}
            method="DELETE"
            confirm="Delete your account? Your profile and sign-in access will be removed. Reservation and audit records will be kept without your profile details."
            redirectTo={ROUTES.home}
            variant="danger"
            className="shrink-0"
          >
            Delete account
          </ActionButton>
        </div>
      </Card>
    </div>
  );
}
