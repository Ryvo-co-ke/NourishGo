import { env } from "@/shared/config/env";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const { GOOGLE_ANALYTICS_ID: measurementId } = env();
  if (!measurementId) {
    return Response.json(
      { error: "Google Analytics is not configured. Set GOOGLE_ANALYTICS_ID at runtime." },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store, max-age=0",
          "X-Robots-Tag": "noindex, nofollow",
        },
      },
    );
  }

  return Response.json(
    { measurementId },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}
