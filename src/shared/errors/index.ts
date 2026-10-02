export type ErrorCode =
  | "VALIDATION"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMIT"
  | "PAYLOAD_TOO_LARGE"
  | "RULE_VIOLATION"
  | "EXTERNAL_SERVICE";

const STATUS: Record<ErrorCode, number> = {
  VALIDATION: 422,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMIT: 429,
  PAYLOAD_TOO_LARGE: 413,
  RULE_VIOLATION: 400,
  EXTERNAL_SERVICE: 502,
};

/** Expected failures. Anything else is treated as a bug and logged. */
export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }

  get status() {
    return STATUS[this.code];
  }
}

export const Errors = {
  validation: (message: string, details?: unknown) => new AppError("VALIDATION", message, details),
  unauthenticated: (message = "Please sign in to continue.") => new AppError("UNAUTHENTICATED", message),
  forbidden: (message = "You do not have access to this action.") => new AppError("FORBIDDEN", message),
  notFound: (what = "Resource") => new AppError("NOT_FOUND", `${what} not found.`),
  conflict: (message: string) => new AppError("CONFLICT", message),
  rateLimit: (message: string) => new AppError("RATE_LIMIT", message),
  payloadTooLarge: (message = "Request body is too large.") => new AppError("PAYLOAD_TOO_LARGE", message),
  rule: (message: string) => new AppError("RULE_VIOLATION", message),
  external: (message: string) => new AppError("EXTERNAL_SERVICE", message),
};
