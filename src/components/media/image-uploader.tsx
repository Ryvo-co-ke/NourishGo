"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2 } from "lucide-react";
import type { ImageRef } from "@/modules/media";
import { buttonClass } from "@/components/ui/primitives";
import { API } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";

interface SignedUpload {
  uploadUrl: string;
  fields: Record<string, string>;
}

/**
 * Uploads straight from the browser to Cloudinary using a server signature.
 * Only the resulting secure URL + public id ever reach our database.
 * When Cloudinary is not configured, an image URL can be pasted instead.
 */
export function ImageUploader({ target, enabled, onUploaded, disabled, allowUrl = true }: { target: "listings" | "vendors"; enabled: boolean; onUploaded: (image: ImageRef) => void | Promise<void>; disabled?: boolean; allowUrl?: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const signed = await apiRequest<SignedUpload>(API.uploads.sign, "POST", { target });
      const body = new FormData();
      Object.entries(signed.fields).forEach(([key, value]) => body.append(key, value));
      body.append("file", file);
      const response = await fetch(signed.uploadUrl, { method: "POST", body });
      const json = (await response.json()) as { secure_url?: string; public_id?: string; error?: { message: string } };
      if (!response.ok || !json.secure_url) throw new Error(json.error?.message ?? "Upload failed");
      await onUploaded({ url: json.secure_url, publicId: json.public_id ?? null });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const addUrl = async () => {
    if (!url.startsWith("https://")) return setError("Paste a full https:// image URL.");
    setError(null);
    await onUploaded({ url, publicId: null });
    setUrl("");
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {enabled && (
          <>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            <button type="button" disabled={busy || disabled} onClick={() => fileRef.current?.click()} className={buttonClass("outline", "sm")}>
              <ImagePlus className="h-3.5 w-3.5" /> {busy ? "Uploading…" : "Upload photo"}
            </button>
          </>
        )}
        {allowUrl && (
          <div className="flex min-w-[240px] flex-1 items-center gap-2 rounded-full border border-stone-300 bg-white py-1 pl-3 pr-1">
            <Link2 className="h-3.5 w-3.5 text-stone-400" />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={enabled ? "…or paste an image URL" : "Paste an image URL (Cloudinary not configured)"} className="min-w-0 flex-1 bg-transparent text-xs outline-none" />
            <button type="button" onClick={addUrl} disabled={!url || disabled} className={buttonClass("primary", "sm")}>Add</button>
          </div>
        )}
      </div>
      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}
