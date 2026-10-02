import "server-only";
import { db } from "@/db";
import { listingRepository, vendorRepository } from "@/infrastructure/persistence/drizzle/repositories";
import {
  assertValidPickupWindow,
  assertValidPricing,
  statusAfterStockChange,
} from "@/domain/listing/listing-policy";
import { MAX_VENDOR_STRIKES } from "@/domain/vendor/vendor-status";
import type { CurrentUser } from "@/modules/auth";
import { auditService } from "@/modules/audit";
import { mediaService, type ImageRef } from "@/modules/media";
import { PERMISSIONS } from "@/shared/constants/permissions";
import { Errors } from "@/shared/errors";
import { slugify, uniqueSuffix } from "@/shared/utils";
import type { ListingInput } from "./contracts";

const toCents = (shillings: number) => Math.round(shillings * 100);

async function approvedVendorOf(user: CurrentUser) {
  const vendor = await vendorRepository.findByUserId(user.id);
  if (!vendor) throw Errors.forbidden("Create a vendor profile first.");
  if (vendor.status !== "approved") throw Errors.forbidden("Your store must be approved before publishing listings.");
  return vendor;
}

/** Loads a listing and proves the caller's store owns it. */
async function ownedListing(user: CurrentUser, listingId: string) {
  const [vendor, listing] = await Promise.all([approvedVendorOf(user), listingRepository.findById(listingId)]);
  if (!listing) throw Errors.notFound("Listing");
  if (listing.vendorId !== vendor.id) throw Errors.forbidden("This listing belongs to another store.");
  return { vendor, listing };
}

function validate(input: ListingInput) {
  assertValidPricing(toCents(input.originalPrice), toCents(input.rescuePrice));
  assertValidPickupWindow(input.pickupStart, input.pickupEnd);
}

export const listingCommands = {
  async create(user: CurrentUser, input: ListingInput) {
    const vendor = await approvedVendorOf(user);
    validate(input);
    if (input.quantity < 1) throw Errors.validation("Quantity must be at least 1.");
    if (input.pickupEnd.getTime() <= Date.now()) throw Errors.validation("Pickup window must end in the future.");

    return db.transaction(async (tx) => {
      const listing = await listingRepository.create(
        {
          vendorId: vendor.id,
          title: input.title,
          slug: `${slugify(input.title)}-${uniqueSuffix(5)}`,
          description: input.description,
          category: input.category,
          originalPriceCents: toCents(input.originalPrice),
          rescuePriceCents: toCents(input.rescuePrice),
          quantityTotal: input.quantity,
          quantityAvailable: input.quantity,
          pickupStart: input.pickupStart,
          pickupEnd: input.pickupEnd,
          dietaryTags: input.dietaryTags,
          allergens: input.allergens,
        },
        tx,
      );
      await auditService.record(user, "listing.created", { type: "listing", id: listing.id }, { title: listing.title }, tx);
      return listing;
    }).then(async (listing) => {
      await Promise.all(
        input.images.map((image, position) =>
          listingRepository.addImage({ listingId: listing.id, url: image.url, publicId: image.publicId ?? null, altText: image.altText ?? listing.title, position }),
        ),
      );
      return listing;
    });
  },

  async update(user: CurrentUser, listingId: string, input: ListingInput) {
    const { listing } = await ownedListing(user, listingId);
    validate(input);
    const sold = listing.quantityTotal - listing.quantityAvailable;
    return listingRepository.update(listing.id, {
      title: input.title,
      description: input.description,
      category: input.category,
      originalPriceCents: toCents(input.originalPrice),
      rescuePriceCents: toCents(input.rescuePrice),
      quantityAvailable: input.quantity,
      quantityTotal: sold + input.quantity,
      pickupStart: input.pickupStart,
      pickupEnd: input.pickupEnd,
      dietaryTags: input.dietaryTags,
      allergens: input.allergens,
      status: statusAfterStockChange(listing.status, input.quantity),
    });
  },

  async setStatus(user: CurrentUser, listingId: string, status: "active" | "paused") {
    const { listing } = await ownedListing(user, listingId);
    if (listing.status === "removed") throw Errors.rule("This listing was removed by moderation.");
    const next = status === "active" ? statusAfterStockChange("active", listing.quantityAvailable) : "paused";
    return listingRepository.update(listing.id, { status: next });
  },

  async remove(user: CurrentUser, listingId: string) {
    const { listing } = await ownedListing(user, listingId);
    const images = await listingRepository.images(listing.id);
    await Promise.all(images.map((image) => mediaService.destroy(image.publicId)));
    await listingRepository.remove(listing.id);
    await auditService.record(user, "listing.deleted", { type: "listing", id: listing.id }, { title: listing.title });
  },

  // ---- Image CRUD (Cloudinary URLs only) -----------------------------------
  async addImage(user: CurrentUser, listingId: string, image: ImageRef) {
    const { listing } = await ownedListing(user, listingId);
    const existing = await listingRepository.images(listing.id);
    if (existing.length >= 6) throw Errors.rule("A listing can have at most 6 photos.");
    return listingRepository.addImage({
      listingId: listing.id,
      url: image.url,
      publicId: image.publicId ?? null,
      altText: image.altText ?? listing.title,
      position: existing.length,
    });
  },

  async updateImage(user: CurrentUser, listingId: string, imageId: string, patch: { altText?: string; position?: number }) {
    await ownedListing(user, listingId);
    const image = await listingRepository.findImage(imageId);
    if (!image || image.listingId !== listingId) throw Errors.notFound("Image");
    return listingRepository.updateImage(imageId, patch);
  },

  async removeImage(user: CurrentUser, listingId: string, imageId: string) {
    await ownedListing(user, listingId);
    const image = await listingRepository.findImage(imageId);
    if (!image || image.listingId !== listingId) throw Errors.notFound("Image");
    await mediaService.destroy(image.publicId);
    await listingRepository.removeImage(imageId);
  },

  // ---- Consumer actions ------------------------------------------------------
  toggleFavorite: (user: CurrentUser, listingId: string) => listingRepository.toggleFavorite(user.id, listingId),

  async flag(user: CurrentUser, listingId: string, reason: string) {
    const listing = await listingRepository.findById(listingId);
    if (!listing) throw Errors.notFound("Listing");
    if (await listingRepository.hasOpenFlagFrom(listingId, user.id)) {
      throw Errors.conflict("You have already reported this listing. Our team is reviewing it.");
    }
    return listingRepository.createFlag({ listingId, reporterId: user.id, reason });
  },

  // ---- Moderation ------------------------------------------------------------
  async moderate(admin: CurrentUser, listingId: string, action: "remove" | "restore", reason?: string) {
    if (!admin.permissions.has(PERMISSIONS.moderateListings)) throw Errors.forbidden();
    const listing = await listingRepository.findById(listingId);
    if (!listing) throw Errors.notFound("Listing");
    const status = action === "remove" ? "removed" : statusAfterStockChange("active", listing.quantityAvailable);
    await listingRepository.update(listingId, { status });
    await auditService.record(admin, `listing.${action}d`, { type: "listing", id: listingId }, { reason: reason ?? null, title: listing.title });
  },

  /** Upholding a flag removes the listing and strikes the vendor; three strikes suspends them. */
  async resolveFlag(admin: CurrentUser, flagId: string, action: "dismiss" | "uphold") {
    const flag = await listingRepository.findFlag(flagId);
    if (!flag || flag.status !== "open") throw Errors.notFound("Open flag");
    const listing = await listingRepository.findById(flag.listingId);
    await listingRepository.updateFlag(flagId, {
      status: action === "uphold" ? "resolved" : "dismissed",
      resolvedById: admin.id,
      resolvedAt: new Date(),
    });
    if (action === "uphold" && listing) {
      await listingRepository.update(listing.id, { status: "removed" });
      const vendor = await vendorRepository.findById(listing.vendorId);
      if (vendor) {
        const strikes = vendor.strikes + 1;
        await vendorRepository.update(vendor.id, {
          strikes,
          ...(strikes >= MAX_VENDOR_STRIKES && vendor.status === "approved"
            ? { status: "suspended" as const, statusReason: `Automatically suspended after ${strikes} upheld reports.` }
            : {}),
        });
      }
    }
    await auditService.record(admin, `flag.${action}`, { type: "listing_flag", id: flagId }, { listingId: flag.listingId, reason: flag.reason });
  },
};
