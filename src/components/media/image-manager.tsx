"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Star, Trash2 } from "lucide-react";
import { API } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";
import { ConfirmationModal } from "@/components/shared/confirmation-modal";
import { ImageUploader } from "./image-uploader";

interface ManagedImage {
  id: string;
  url: string;
  altText: string;
  position: number;
}

/** Full image CRUD for an existing listing: add, reorder, edit alt text, delete. */
export function ImageManager({ listingId, images, uploadsEnabled }: { listingId: string; images: ManagedImage[]; uploadsEnabled: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [imageToDelete, setImageToDelete] = useState<ManagedImage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const run = async (action: () => Promise<unknown>) => {
    setError(null);
    try {
      await action();
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  /** Persists a full ordering so positions stay contiguous. */
  const reorder = (ordered: ManagedImage[]) =>
    run(() => Promise.all(ordered.map((img, position) => apiRequest(API.listings.image(listingId, img.id), "PATCH", { position }))));

  const moveFirst = (image: ManagedImage) => reorder([image, ...images.filter((i) => i.id !== image.id)]);

  const moveEarlier = (index: number) => {
    const ordered = [...images];
    [ordered[index - 1], ordered[index]] = [ordered[index], ordered[index - 1]];
    return reorder(ordered);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image, index) => (
          <div key={image.id} className="group overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="relative aspect-[4/3] bg-sand">
              <Image src={image.url} alt={image.altText} fill sizes="200px" className="object-cover" />
              {index === 0 && <span className="absolute left-2 top-2 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">Cover</span>}
              <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                {index > 0 && (
                  <button type="button" onClick={() => moveFirst(image)} className="grid h-7 w-7 place-items-center rounded-full bg-white shadow" title="Make cover">
                    <Star className="h-3.5 w-3.5" />
                  </button>
                )}
                {index > 0 && (
                  <button type="button" onClick={() => moveEarlier(index)} className="grid h-7 w-7 place-items-center rounded-full bg-white shadow" title="Move earlier">
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                )}
                <button type="button" onClick={() => setImageToDelete(image)} className="grid h-7 w-7 place-items-center rounded-full bg-white text-red-600 shadow" title="Delete">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <input
              defaultValue={image.altText}
              onBlur={(e) => e.target.value !== image.altText && run(() => apiRequest(API.listings.image(listingId, image.id), "PATCH", { altText: e.target.value }))}
              className="w-full border-t border-stone-100 px-3 py-2 text-xs outline-none focus:bg-brand-50"
              placeholder="Describe this photo"
            />
          </div>
        ))}
      </div>
      <ImageUploader target="listings" enabled={uploadsEnabled} disabled={images.length >= 6} onUploaded={(ref) => run(() => apiRequest(API.listings.images(listingId), "POST", ref))} />
      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      <ConfirmationModal
        open={Boolean(imageToDelete)}
        title="Delete this photo?"
        confirmLabel="Delete photo"
        destructive
        pending={deleting}
        onCancel={() => setImageToDelete(null)}
        onConfirm={async () => {
          if (!imageToDelete) return;
          setDeleting(true);
          setError(null);
          try {
            await apiRequest(API.listings.image(listingId, imageToDelete.id), "DELETE");
            setImageToDelete(null);
            router.refresh();
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setDeleting(false);
          }
        }}
      >
        This photo will be permanently removed from your listing.
      </ConfirmationModal>
    </div>
  );
}
