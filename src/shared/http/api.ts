import { NextResponse, type NextRequest } from "next/server";
import { ZodError, type ZodType } from "zod";
import { AppError, Errors } from "@/shared/errors";
import { DomainRuleError } from "@/domain/shared/domain-error";
import { logger } from "@/shared/logger";

const DEFAULT_JSON_LIMIT = 256 * 1024; // 256 KiB; images upload directly to Cloudinary.
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function responseHeaders(status: number) {
  return {
    "Cache-Control": status >= 400 ? "no-store" : "private, no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
  };
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status, headers: responseHeaders(status) });
}

export function toErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message, details: error.details } },
      { status: error.status, headers: responseHeaders(error.status) },
    );
  }
  if (error instanceof DomainRuleError) {
    return NextResponse.json(
      { error: { code: "RULE_VIOLATION", message: error.message } },
      { status: 400, headers: responseHeaders(400) },
    );
  }
  if (error instanceof ZodError) {
    const first = error.issues[0];
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION",
          message: first ? `${first.path.join(".") || "input"}: ${first.message}` : "Invalid input.",
          details: error.issues,
        },
      },
      { status: 422, headers: responseHeaders(422) },
    );
  }
  // Never leak SQL errors, stack traces, env values or provider responses to clients.
  logger.error("Unhandled API error", error);
  return NextResponse.json(
    { error: { code: "INTERNAL", message: "Something went wrong. Please try again." } },
    { status: 500, headers: responseHeaders(500) },
  );
}

type RouteContext<P> = { params: Promise<P> };
export interface RouteOptions {
  /** Paystack webhooks are cross-origin but authenticate with HMAC instead. */
  verifyOrigin?: boolean;
}

/**
 * Rejects cross-site browser writes. SameSite=Lax cookies already stop most CSRF;
 * this is a second, explicit boundary using Origin/Sec-Fetch-Site.
 */
function assertSameOrigin(request: NextRequest) {
  if (!MUTATING_METHODS.has(request.method)) return;
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") throw Errors.forbidden("Cross-site request blocked.");

  const origin = request.headers.get("origin");
  if (!origin) return; // Non-browser clients. Authentication/permissions still apply.

  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw Errors.forbidden("Invalid request origin.");
  }
  const requestHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  if (originHost !== requestHost) throw Errors.forbidden("Request origin does not match this site.");
}

/** Wraps a route handler with origin checking and uniform error translation. */
export function route<P = Record<string, string>>(
  handler: (request: NextRequest, context: RouteContext<P>) => Promise<Response>,
  options: RouteOptions = {},
) {
  return async (request: NextRequest, context: RouteContext<P>) => {
    try {
      if (options.verifyOrigin !== false) assertSameOrigin(request);
      return await handler(request, context);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

export async function parseBody<T>(request: Request, schema: ZodType<T>, maxBytes = DEFAULT_JSON_LIMIT): Promise<T> {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) throw Errors.payloadTooLarge();

  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim();
  if (contentType && contentType !== "application/json") throw Errors.validation("Content-Type must be application/json.");

  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > maxBytes) throw Errors.payloadTooLarge();

  let json: unknown = {};
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      throw Errors.validation("Request body must be valid JSON.");
    }
  }
  return schema.parse(json);
}
