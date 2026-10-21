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

function uploadToCloudinary(
  uploadUrl: string,
  body: FormData,
  onProgress: (progress: number) => void,
  onProcessing: () => void,
): Promise<{ secure_url: string; public_id?: string }> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", uploadUrl);
    request.timeout = 120_000;
    request.upload.addEventListener("progress", (event) => {
      if (!event.lengthComputable) return;
      const progress = Math.round((event.loaded / event.total) * 100);
      onProgress(progress);
      if (progress === 100) onProcessing();
    });
    request.addEventListener("load", () => {
      let result: unknown;
      try {
        result = JSON.parse(request.responseText) as unknown;
      } catch {
        reject(new Error("Cloudinary returned an invalid response."));
        return;
      }
      if (typeof result !== "object" || result === null) {
        reject(new Error("Cloudinary returned an invalid response."));
        return;
      }
      const response = result as Record<string, unknown>;
      const error = response.error;
      const message =
        typeof error === "object" && error !== null && "message" in error && typeof error.message === "string"
          ? error.message
          : "Upload failed.";
      if (request.status < 200 || request.status >= 300 || typeof response.secure_url !== "string") {
        reject(new Error(message));
        return;
      }
      resolve({
        secure_url: response.secure_url,
        public_id: typeof response.public_id === "string" ? response.public_id : undefined,
      });
    });
    request.addEventListener("error", () => reject(new Error("Upload failed. Check your connection and try again.")));
    request.addEventListener("timeout", () => reject(new Error("Upload timed out. Try a smaller image or check your connection.")));
    request.send(body);
  });
}

/**
 * Uploads straight from the browser to Cloudinary using a server signature.
 * Only the resulting secure URL + public id ever reach our database.
 * When Cloudinary is not configured, an image URL can be pasted instead.
 */
export function ImageUploader({ target, enabled, onUploaded, disabled, allowUrl = true }: { target: "listings" | "vendors" | "avatars"; enabled: boolean; onUploaded: (image: ImageRef) => void | Promise<void>; disabled?: boolean; allowUrl?: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadStage, setUploadStage] = useState<string | null>(null);

  const upload = async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Choose an image smaller than 10 MB.");
      return;
    }
    setBusy(true);
    setError(null);
    setUploadProgress(null);
    setUploadStage("Preparing upload…");
    try {
      const signed = await apiRequest<SignedUpload>(API.uploads.sign, "POST", { target });
      const body = new FormData();
      Object.entries(signed.fields).forEach(([key, value]) => body.append(key, value));
      body.append("file", file);
      setUploadStage("Uploading photo…");
      const result = await uploadToCloudinary(
        signed.uploadUrl,
        body,
        setUploadProgress,
        () => setUploadStage("Processing photo…"),
      );
      setUploadStage("Saving photo…");
      await onUploaded({ url: result.secure_url, publicId: result.public_id ?? null });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      setUploadProgress(null);
      setUploadStage(null);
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
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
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
      {busy && (
        <div className="w-full space-y-1.5" aria-live="polite">
          <div className="flex items-center justify-between gap-3 text-xs text-stone-500">
            <span>{uploadStage}</span>
            {uploadProgress !== null && <span>{uploadProgress}%</span>}
          </div>
          <div
            role="progressbar"
            aria-label={uploadStage ?? "Uploading image"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={uploadProgress ?? undefined}
            className="h-1.5 overflow-hidden rounded-full bg-stone-200"
          >
            <div
              className={`h-full rounded-full bg-brand-600 transition-[width] duration-200 ${uploadProgress === null ? "w-1/3 animate-pulse" : ""}`}
              style={uploadProgress === null ? undefined : { width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}
      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}
