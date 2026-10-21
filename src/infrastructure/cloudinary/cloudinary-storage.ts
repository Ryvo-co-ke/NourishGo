import { createHash } from "node:crypto";
import type { MediaStorage, SignedUpload } from "@/domain/media/media-storage";
import { env, isCloudinaryConfigured } from "@/shared/config/env";
import { Errors } from "@/shared/errors";

function sign(params: Record<string, string>, secret: string) {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(payload + secret).digest("hex");
}

/** Signed direct-to-Cloudinary uploads. Files never pass through our servers. */
export class CloudinaryStorage implements MediaStorage {
  get enabled() {
    return isCloudinaryConfigured();
  }

  signUpload(folder: string): SignedUpload {
    if (!this.enabled) throw Errors.rule("Image uploads are not configured on this server.");
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_FOLDER } = env();
    const params = {
      folder: `${CLOUDINARY_FOLDER}/${folder}`,
      timestamp: String(Math.floor(Date.now() / 1000)),
      allowed_formats: "jpg,jpeg,png,webp",
      transformation: folder.includes("/avatars/") || folder.startsWith("avatars/")
        ? "c_limit,w_1200,h_1200,q_auto:good,f_auto"
        : "c_limit,w_2400,h_2400,q_auto:good",
    };
    return {
      uploadUrl: `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      fields: { ...params, api_key: CLOUDINARY_API_KEY, signature: sign(params, CLOUDINARY_API_SECRET) },
    };
  }

  async destroy(publicId: string): Promise<void> {
    if (!this.enabled) return;
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = env();
    const params = { public_id: publicId, timestamp: String(Math.floor(Date.now() / 1000)) };
    const body = new URLSearchParams({ ...params, api_key: CLOUDINARY_API_KEY, signature: sign(params, CLOUDINARY_API_SECRET) });
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/destroy`, {
      method: "POST",
      body,
    });
    const result = (await response.json()) as { result?: string; error?: { message?: string } };
    if (!response.ok || result.error || (result.result !== "ok" && result.result !== "not found")) {
      const detail = result.error?.message ?? result.result;
      throw Errors.external(`Could not delete the image from Cloudinary.${detail ? ` ${detail}` : ""}`);
    }
  }
}

export const mediaStorage: MediaStorage = new CloudinaryStorage();
