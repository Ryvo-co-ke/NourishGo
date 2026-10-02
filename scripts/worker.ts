/**
 * Background worker process (docker compose `worker` service).
 * Usage: npx tsx scripts/worker.ts
 */
import "./load-env";
import { startExpiryWorker } from "../src/workers/reservation-expiry.worker";

startExpiryWorker();
process.on("SIGTERM", () => process.exit(0));
