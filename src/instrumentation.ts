/**
 * Runs once when the Node server boots: super-admin bootstrap and seeding
 * (each gated by its env flag), plus the in-process expiry worker when
 * INLINE_WORKER=true (single-container deployments). In Docker Compose the
 * dedicated `worker` service does this instead.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const { systemService } = await import("./modules/system");
  await systemService.runStartupTasks();

  if (process.env.INLINE_WORKER === "true") {
    const { startExpiryWorker } = await import("./workers/reservation-expiry.worker");
    startExpiryWorker();
  }
}
