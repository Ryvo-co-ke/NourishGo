import { logger } from "../shared/logger";

const INTERVAL_MS = 60_000;

/** Releases unpaid holds and closes missed pickups every minute. */
export function startExpiryWorker() {
  const globalState = globalThis as typeof globalThis & { __expiryWorker?: NodeJS.Timeout };
  if (globalState.__expiryWorker) return;

  const tick = async () => {
    try {
      const { reservationService } = await import("../modules/reservation/reservation.service");
      const expired = await reservationService.expireStale();
      if (expired) logger.info("Expired reservations", { expired });

      const { passwordResetService } = await import("../modules/auth/password-reset.service");
      await passwordResetService.purgeSpent();
    } catch (error) {
      logger.error("Expiry worker tick failed", error);
    }
  };

  globalState.__expiryWorker = setInterval(tick, INTERVAL_MS);
  void tick();
  logger.info("Reservation expiry worker started");
}
