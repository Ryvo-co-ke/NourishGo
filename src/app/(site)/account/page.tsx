
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Leaf, MapPin, PiggyBank, ShoppingBag, Wind } from "lucide-react";

import { PickupQr } from "@/components/food/pickup-qr";
import { ConsumerProfileForm } from "@/components/auth/consumer-profile-form";
import { ActionButton } from "@/components/shared/action-button";
import {
  EmptyState,
  StatCard,
  StatusPill,
  buttonClass,
} from "@/components/ui/primitives";

import { authService } from "@/modules/auth";
import { userRepository } from "@/infrastructure/persistence/drizzle/repositories";
import { mediaService } from "@/modules/media";
import { impactService } from "@/modules/impact";
import { reservationService } from "@/modules/reservation";

import { ASSETS } from "@/shared/constants/assets";
import { API, ROUTES } from "@/shared/constants/endpoints";
import {
  formatDateTime,
  formatMoney,
  formatNumber,
  formatTime,
} from "@/shared/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My reservations",
};

export default async function AccountPage() {
  const user = await authService.currentUser();

  if (!user) {
    redirect(`${ROUTES.login}?next=${ROUTES.account}`);
  }

  const [reservations, impact, profile] = await Promise.all([
    reservationService.mine(user.id),
    impactService.forConsumer(user.id),
    user.role === "consumer"
      ? userRepository.findProfileById(user.id)
      : Promise.resolve(null),
  ]);

  const upcoming = reservations.filter(
    (reservation) =>
      reservation.status === "confirmed" ||
      reservation.status === "pending_payment",
  );

  const past = reservations.filter(
    (reservation) => !upcoming.includes(reservation),
  );

  const firstName = user.name.trim().split(/\s+/)[0] || "there";

  return (
    <main className="mx-auto max-w-[1400px] space-y-14 px-4 py-10 sm:px-6 sm:py-14 lg:space-y-16 lg:px-8 lg:py-20">
      {/* Page introduction */}
      <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-start lg:gap-16">
        <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Your account
        </h1>

        <p className="max-w-3xl text-base leading-7 text-stone-700 sm:text-lg sm:leading-8">
          Welcome back, {firstName}. Manage your details, keep track of
          your upcoming pickups, and see the difference you&apos;re making
          every time you rescue good food.
        </p>
      </section>

      {/* Profile */}
      {profile && (
        <section aria-label="Your profile">
          <ConsumerProfileForm
            name={profile.name}
            email={profile.email}
            phone={profile.phone}
            avatarUrl={profile.avatarUrl}
            uploadsEnabled={mediaService.isEnabled()}
          />
        </section>
      )}

      {/* Impact */}
      <section aria-labelledby="impact-heading">
        <div className="mb-6">
          <h2
            id="impact-heading"
            className="text-2xl font-semibold tracking-tight text-ink"
          >
            Your impact
          </h2>

          <p className="mt-2 text-sm leading-6 text-stone-500">
            Every meal rescued makes a difference. Here&apos;s yours so far.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Meals rescued"
            value={formatNumber(impact.itemsRescued)}
            icon={<ShoppingBag className="h-4 w-4" />}
          />

          <StatCard
            label="Money saved"
            value={formatMoney(impact.moneySavedCents)}
            icon={<PiggyBank className="h-4 w-4" />}
            tone="accent"
          />

          <StatCard
            label="Food saved"
            value={`${formatNumber(impact.foodSavedKg, 1)} kg`}
            icon={<Leaf className="h-4 w-4" />}
          />

          <StatCard
            label="CO₂ avoided"
            value={`${formatNumber(impact.co2AvoidedKg, 1)} kg`}
            icon={<Wind className="h-4 w-4" />}
            tone="ink"
          />
        </div>
      </section>

      {/* Upcoming pickups */}
      <section aria-labelledby="upcoming-heading">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="upcoming-heading"
              className="text-2xl font-semibold tracking-tight text-ink"
            >
              Upcoming pickups
            </h2>

            <p className="mt-2 text-sm leading-6 text-stone-500">
              Your reservations and everything you need for collection.
            </p>
          </div>

          {upcoming.length > 0 && (
            <p className="text-sm text-stone-500">
              {upcoming.length}{" "}
              {upcoming.length === 1 ? "reservation" : "reservations"}
            </p>
          )}
        </div>

        {upcoming.length > 0 ? (
          <div className="divide-y divide-stone-200 border-y border-stone-200">
            {upcoming.map((reservation) => (
              <article
                key={reservation.id}
                className="grid gap-5 py-6 sm:grid-cols-[112px_minmax(0,1fr)] sm:gap-6 lg:grid-cols-[128px_minmax(0,1fr)_auto] lg:items-center"
              >
                {/* Food image */}
                <Link
                  href={ROUTES.food(reservation.listingSlug)}
                  aria-label={`View ${reservation.listingTitle}`}
                  className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-sand sm:aspect-square"
                >
                  <Image
                    src={reservation.image ?? ASSETS.listingFallback}
                    alt={reservation.listingTitle}
                    fill
                    sizes="(max-width: 639px) 100vw, 128px"
                    className="object-cover transition duration-300 hover:scale-105"
                  />
                </Link>

                {/* Reservation details */}
                <div className="min-w-0">
                  <StatusPill status={reservation.status} />

                  <Link
                    href={ROUTES.food(reservation.listingSlug)}
                    className="mt-2 block text-lg font-semibold tracking-tight text-ink transition hover:text-brand-700"
                  >
                    {reservation.listingTitle}
                  </Link>

                  <p className="mt-1 text-sm text-stone-500">
                    {reservation.vendorName}
                  </p>

                  {(reservation.vendorAddress ||
                    reservation.vendorNeighborhood) && (
                    <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-stone-600">
                      <MapPin
                        className="mt-1 h-4 w-4 shrink-0 text-stone-400"
                        aria-hidden="true"
                      />

                      <span>
                        {[
                          reservation.vendorAddress,
                          reservation.vendorNeighborhood,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </p>
                  )}

                  <p className="mt-1 text-sm leading-6 text-stone-600">
                    Pickup:{" "}
                    <span className="font-medium text-ink">
                      {formatDateTime(reservation.pickupStart)}
                    </span>
                    {" – "}
                    {formatTime(reservation.pickupEnd)}
                  </p>

                  <p className="mt-2 text-sm text-stone-500">
                    {reservation.quantity} ×{" "}
                    {formatMoney(reservation.unitPriceCents)}
                    {" · "}
                    <span className="font-semibold text-ink">
                      {formatMoney(reservation.totalCents)}
                    </span>
                  </p>

                  {reservation.status === "pending_payment" && (
                    <div className="mt-4">
                      <ActionButton
                        endpoint={API.reservations.cancel(reservation.id)}
                        confirm="Cancel this reservation?"
                        variant="outline"
                      >
                        Cancel reservation
                      </ActionButton>
                    </div>
                  )}
                </div>

                {/* Pickup QR */}
                <div className="flex items-center gap-4 border-t border-stone-100 pt-5 sm:col-span-2 lg:col-span-1 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  {reservation.status === "confirmed" ? (
                    <div className="flex flex-wrap items-center gap-4">
                      <PickupQr code={reservation.pickupCode} />

                      <p className="max-w-[140px] text-xs leading-5 text-stone-500">
                        Have your pickup code ready when collecting your food.
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm font-medium text-accent-700">
                      Awaiting payment
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border-y border-stone-200 py-10">
            <EmptyState
              title="No upcoming pickups"
              description="Find something delicious ending soon near you."
              action={
                <Link
                  href={ROUTES.explore}
                  className={buttonClass("primary")}
                >
                  Explore food
                </Link>
              }
            />
          </div>
        )}
      </section>

      {/* Pickup history */}
      {past.length > 0 && (
        <section aria-labelledby="history-heading">
          <div className="mb-6">
            <h2
              id="history-heading"
              className="text-2xl font-semibold tracking-tight text-ink"
            >
              Pickup history
            </h2>

            <p className="mt-2 text-sm leading-6 text-stone-500">
              Your previous reservations, all in one place.
            </p>
          </div>

          <div className="divide-y divide-stone-200 border-y border-stone-200">
            {past.map((reservation) => (
              <div
                key={reservation.id}
                className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink">
                    {reservation.listingTitle}
                  </p>

                  <p className="mt-1 text-sm text-stone-500">
                    {reservation.vendorName}
                  </p>

                  <p className="mt-1 text-xs text-stone-400">
                    {formatDateTime(reservation.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  <span className="text-sm font-semibold text-ink">
                    {formatMoney(reservation.totalCents)}
                  </span>

                  <StatusPill status={reservation.status} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
