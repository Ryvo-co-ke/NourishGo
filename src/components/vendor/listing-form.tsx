"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { ImageRef } from "@/modules/media";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/primitives";
import { ImageUploader } from "@/components/media/image-uploader";
import { DIETARY_TAGS, FOOD_CATEGORIES, FOOD_CATEGORY_META } from "@/shared/constants/food";
import { API, ROUTES } from "@/shared/constants/endpoints";
import { apiRequest } from "@/shared/http/client";
import { formatMoney, toLocalInput } from "@/shared/utils";

export interface ListingFormValues {
  id?: string;
  title: string;
  description: string;
  category: string;
  originalPrice: number | "";
  rescuePrice: number | "";
  quantity: number | "";
  pickupStart: string;
  pickupEnd: string;
  dietaryTags: string[];
  allergens: string[];
}

/** One form for create and edit. Images are managed inline on create, via ImageManager on edit. */
export function ListingForm({ initial, uploadsEnabled }: { initial?: ListingFormValues; uploadsEnabled: boolean }) {
  const isEdit = Boolean(initial?.id);
  const [images, setImages] = useState<ImageRef[]>([]);
  const [dietary, setDietary] = useState<string[]>(initial?.dietaryTags ?? []);
  const [prices, setPrices] = useState({ original: initial?.originalPrice ?? "", rescue: initial?.rescuePrice ?? "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const now = new Date();
  const defaults = {
    start: initial?.pickupStart ?? toLocalInput(new Date(now.getTime() + 30 * 60_000)),
    end: initial?.pickupEnd ?? toLocalInput(new Date(now.getTime() + 4 * 3_600_000)),
  };
  const discount = prices.original && prices.rescue ? Math.round(((Number(prices.original) - Number(prices.rescue)) / Number(prices.original)) * 100) : null;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      title: form.get("title"),
      description: form.get("description"),
      category: form.get("category"),
      originalPrice: form.get("originalPrice"),
      rescuePrice: form.get("rescuePrice"),
      quantity: form.get("quantity"),
      pickupStart: new Date(String(form.get("pickupStart"))).toISOString(),
      pickupEnd: new Date(String(form.get("pickupEnd"))).toISOString(),
      dietaryTags: dietary,
      allergens: String(form.get("allergens") ?? "").split(",").map((a) => a.trim()).filter(Boolean),
      images,
    };
    setBusy(true);
    setError(null);
    try {
      if (isEdit) await apiRequest(API.listings.update(initial!.id!), "PUT", payload);
      else await apiRequest(API.listings.create, "POST", payload);
      window.location.href = ROUTES.vendor.listings;
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2"><Input name="title" required defaultValue={initial?.title} placeholder="e.g. Surprise pastry bag" /></Field>
        <Field label="Category">
          <Select name="category" defaultValue={initial?.category ?? "prepared_meal"}>
            {FOOD_CATEGORIES.map((c) => <option key={c} value={c}>{FOOD_CATEGORY_META[c].emoji} {FOOD_CATEGORY_META[c].label}</option>)}
          </Select>
        </Field>
        <Field label={isEdit ? "Quantity still available" : "Quantity available"}><Input name="quantity" type="number" min={isEdit ? 0 : 1} max={500} required defaultValue={initial?.quantity ?? 5} /></Field>
        <Field label="Original price (KSh)"><Input name="originalPrice" type="number" min={1} step="1" required value={prices.original} onChange={(e) => setPrices((p) => ({ ...p, original: e.target.value === "" ? "" : Number(e.target.value) }))} /></Field>
        <Field label="Rescue price (KSh)" hint={discount !== null ? `${discount}% off · buyer pays ${formatMoney(Number(prices.rescue) * 100)} (min 30% off)` : "Must be at least 30% below the original"}>
          <Input name="rescuePrice" type="number" min={1} step="1" required value={prices.rescue} onChange={(e) => setPrices((p) => ({ ...p, rescue: e.target.value === "" ? "" : Number(e.target.value) }))} />
        </Field>
        <Field label="Pickup opens"><Input name="pickupStart" type="datetime-local" required defaultValue={defaults.start} /></Field>
        <Field label="Pickup closes"><Input name="pickupEnd" type="datetime-local" required defaultValue={defaults.end} /></Field>
        <Field label="Description" className="sm:col-span-2"><Textarea name="description" defaultValue={initial?.description} placeholder="What might be inside? How should it be stored?" /></Field>
        <Field label="Allergens" hint="Comma separated, e.g. gluten, dairy, nuts" className="sm:col-span-2"><Input name="allergens" defaultValue={initial?.allergens.join(", ")} /></Field>
      </div>

      <div>
        <p className="mb-2 text-[13px] font-bold text-stone-700">Dietary tags</p>
        <div className="flex flex-wrap gap-2">
          {DIETARY_TAGS.map((tag) => {
            const active = dietary.includes(tag);
            return (
              <button key={tag} type="button" onClick={() => setDietary((d) => (active ? d.filter((t) => t !== tag) : [...d, tag]))} className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${active ? "border-brand-600 bg-brand-600 text-white" : "border-stone-300 bg-white text-stone-600"}`}>
                {tag.replace("_", " ")}
              </button>
            );
          })}
        </div>
      </div>

      {!isEdit && (
        <div>
          <p className="mb-2 text-[13px] font-bold text-stone-700">Photos <span className="font-medium text-stone-400">(up to 6 — first is the cover)</span></p>
          {images.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-3">
              {images.map((image, i) => (
                <div key={image.url + i} className="relative h-24 w-32 overflow-hidden rounded-xl bg-sand">
                  <Image src={image.url} alt="" fill sizes="128px" className="object-cover" />
                  <button type="button" onClick={() => setImages((list) => list.filter((_, idx) => idx !== i))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white shadow" aria-label="Remove">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <ImageUploader target="listings" enabled={uploadsEnabled} disabled={images.length >= 6} onUploaded={(ref) => setImages((list) => [...list, ref])} />
        </div>
      )}

      <FormMessage error={error} />
      <button type="submit" disabled={busy} className={buttonClass("primary", "lg")}>{busy ? "Saving…" : isEdit ? "Save changes" : "Publish listing"}</button>
    </form>
  );
}
