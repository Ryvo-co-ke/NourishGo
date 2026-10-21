import "server-only";
import { z } from "zod";
import { mediaStorage } from "@/infrastructure/cloudinary/cloudinary-storage";
import { env } from "@/shared/config/env";

export const uploadTargetSchema = z.object({
  target: z.enum(["listings", "vendors", "avatars"]),
});

const trustedImageUrl = z.string().url().refine((value) => {
  const host = new URL(value).hostname;
  return host === "res.cloudinary.com" || host === "images.unsplash.com";
}, "Images must be hosted on Cloudinary or Unsplash.");

export const imageRefSchema = z.object({
  url: trustedImageUrl,
  publicId: z.string().optional().nullable(),
  altText: z.string().max(160).optional(),
});
export type ImageRef = z.infer<typeof imageRefSchema>;

/** Signed direct uploads; the database only stores the resulting URL + public id. */
export const mediaService = {
  isEnabled: () => mediaStorage.enabled,
  signUpload: (ownerId: string, target: "listings" | "vendors" | "avatars") => mediaStorage.signUpload(`${target}/${ownerId}`),
  ownsUpload: (ownerId: string, target: "avatars", publicId: string) =>
    publicId.startsWith(`${env().CLOUDINARY_FOLDER}/${target}/${ownerId}/`),
  destroy: async (publicId: string | null | undefined) => {
    if (publicId) await mediaStorage.destroy(publicId);
  },
};
