import { checkDatabaseConnection } from "@/db/health";
import { logger } from "@/shared/logger";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await checkDatabaseConnection();
    logger.info("Database health check passed");
    return Response.json({ ok: true, database: "reachable" });
  } catch (error) {
    logger.warn("Database health check failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return Response.json({ ok: false, database: "unreachable" }, { status: 503 });
  }
}
