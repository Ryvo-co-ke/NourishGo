import type { EmailMessage } from "@/domain/notification/email-sender";
import { emailSender } from "@/infrastructure/email/nodemailer-sender";
import { notificationRepository } from "@/infrastructure/persistence/drizzle/repositories";
import type { DbExecutor } from "@/db";
import { env } from "@/shared/config/env";
import { ROUTES } from "@/shared/constants/endpoints";
import { logger } from "@/shared/logger";

/** Absolute URL for links inside emails. */
export const appUrl = (path: string) => `${env().APP_URL.replace(/\/$/, "")}${path}`;

export function adminAlertRecipients(): string[] {
  const config = env();
  const configured = config.ADMIN_ALERT_EMAILS.split(",").map((value) => value.trim()).filter(Boolean);
  return configured.length ? configured : [config.SUPER_ADMIN_EMAIL].filter(Boolean);
}

/**
 * Email is a side effect: a failing mail server must never break a checkout
 * or a vendor approval. Everything here is fire-and-forget with logging.
 */
export const notificationService = {
  dispatch(message: EmailMessage) {
    void emailSender.send(message).catch((error) => logger.error("Email delivery failed", { subject: message.subject, error: String(error) }));
  },

  /** In-app notification bell entry. */
  inApp(userId: string, title: string, body: string, href: string = ROUTES.account, executor?: DbExecutor) {
    return notificationRepository.create({ userId, title, body, href }, executor);
  },
};
