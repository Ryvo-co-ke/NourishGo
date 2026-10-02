import { randomBytes } from "node:crypto";
import { z } from "zod";

/** Secure but ephemeral fallback for managed previews that strip local env files. */
const EPHEMERAL_AUTH_SECRET = randomBytes(48).toString("base64url");

const bool = z
  .string()
  .optional()
  .transform((value) => value?.toLowerCase() === "true");

const schema = z.object({
  NODE_ENV: z.string().default("development"),
  APP_NAME: z.string().default("NourishGo"),
  APP_URL: z.string().default("http://localhost:3000"),
  APP_DOMAIN: z.string().default("localhost"),
  GOOGLE_ANALYTICS_ID: z
    .string()
    .trim()
    .regex(/^(?:|G-[A-Z0-9]+)$/i, "GOOGLE_ANALYTICS_ID must be a Google Analytics 4 Measurement ID such as G-XXXXXXXXXX.")
    .default(""),
  GOOGLE_SITE_VERIFICATION: z.string().default(""),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  AUTH_SECRET: z.string().min(32).default(EPHEMERAL_AUTH_SECRET),
  AUTH_COOKIE_NAME: z.string().default("nourishgo_session"),
  AUTH_SESSION_MAX_AGE_DAYS: z.coerce.number().default(7),

  BOOTSTRAP_SUPER_ADMIN: bool,
  SUPER_ADMIN_NAME: z.string().default("NourishGo Super Admin"),
  SUPER_ADMIN_EMAIL: z.string().default(""),
  SUPER_ADMIN_PASSWORD: z.string().default(""),
  SUPER_ADMIN_PHONE: z.string().default(""),

  SEED_ENABLED: bool,
  SEED_RESET_DATABASE: bool,

  CLOUDINARY_URL: z.string().default(""),
  CLOUDINARY_CLOUD_NAME: z.string().default(""),
  CLOUDINARY_API_KEY: z.string().default(""),
  CLOUDINARY_API_SECRET: z.string().default(""),
  CLOUDINARY_FOLDER: z.string().default("nourishgo"),

  PAYMENT_PROVIDER: z.enum(["paystack", "simulated"]).default("paystack"),
  PAYMENT_ALLOW_SIMULATION: bool,
  PAYSTACK_SECRET_KEY: z.string().default(""),
  PAYSTACK_PUBLIC_KEY: z.string().default(""),
  PAYSTACK_CURRENCY: z.string().default("KES"),
  PAYSTACK_BASE_URL: z.string().default("https://api.paystack.co"),

  EMAIL_ENABLED: z
    .string()
    .optional()
    .transform((value) => value?.toLowerCase() !== "false"),
  EMAIL_FROM: z.string().default("NourishGo <hello@nourishgo.co.ke>"),
  EMAIL_REPLY_TO: z.string().default(""),
  SMTP_HOST: z.string().default(""),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_SECURE: bool,
  SMTP_USER: z.string().default(""),
  SMTP_PASS: z.string().default(""),
  ADMIN_ALERT_EMAILS: z.string().default(""),

  PASSWORD_RESET_TTL_MINUTES: z.coerce.number().default(45),
  RESERVATION_HOLD_MINUTES: z.coerce.number().default(15),
  LOG_LEVEL: z.string().default("info"),
}).superRefine(({ CLOUDINARY_URL }, ctx) => {
  if (!CLOUDINARY_URL) return;

  let url: URL;
  try {
    url = new URL(CLOUDINARY_URL);
  } catch {
    ctx.addIssue({ code: "custom", path: ["CLOUDINARY_URL"], message: "CLOUDINARY_URL must be a valid Cloudinary URL." });
    return;
  }

  if (
    url.protocol !== "cloudinary:" ||
    !url.hostname ||
    url.hostname.endsWith(".") ||
    !url.username ||
    !url.password ||
    (url.pathname !== "" && url.pathname !== "/") ||
    url.search ||
    url.hash
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["CLOUDINARY_URL"],
      message: "CLOUDINARY_URL must contain a cloud name, API key, and API secret.",
    });
  }
}).transform((config) => {
  if (!config.CLOUDINARY_URL) return config;

  const url = new URL(config.CLOUDINARY_URL);
  return {
    ...config,
    CLOUDINARY_CLOUD_NAME: url.hostname,
    CLOUDINARY_API_KEY: decodeURIComponent(url.username),
    CLOUDINARY_API_SECRET: decodeURIComponent(url.password),
  };
});

export type Env = z.infer<typeof schema>;

let cached: Env | null = null;

/** Validated server environment. Parsed lazily so builds never need secrets. */
export function env(): Env {
  if (!cached) cached = schema.parse(process.env);
  return cached;
}

export const isCloudinaryConfigured = () => {
  const e = env();
  return Boolean(e.CLOUDINARY_CLOUD_NAME && e.CLOUDINARY_API_KEY && e.CLOUDINARY_API_SECRET);
};

/** Safe-to-log configuration warnings; never includes credential values. */
export function securityConfigurationWarnings(): string[] {
  const config = env();
  const warnings: string[] = [];
  if (!process.env.AUTH_SECRET) warnings.push("AUTH_SECRET is missing: using a secure ephemeral key; sessions will end on restart.");
  if (config.BOOTSTRAP_SUPER_ADMIN) warnings.push("BOOTSTRAP_SUPER_ADMIN is enabled; disable it after initial setup.");
  if (config.SEED_ENABLED) warnings.push("SEED_ENABLED is enabled; disable it in production.");
  if (config.SEED_RESET_DATABASE) warnings.push("SEED_RESET_DATABASE is enabled and can destroy production data.");
  if (config.PAYMENT_ALLOW_SIMULATION) warnings.push("PAYMENT_ALLOW_SIMULATION is enabled; never use simulated payment in production.");
  if (!config.PAYSTACK_SECRET_KEY) warnings.push("PAYSTACK_SECRET_KEY is missing; real payments are unavailable.");
  if (!isCloudinaryConfigured()) warnings.push("Cloudinary is not configured; direct image upload is unavailable.");
  if (!config.SMTP_HOST) warnings.push("SMTP is not configured; transactional email will only be logged.");
  return warnings;
}
