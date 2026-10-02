import nodemailer, { type Transporter } from "nodemailer";
import type { EmailMessage, EmailSender } from "@/domain/notification/email-sender";
import { env } from "@/shared/config/env";
import { logger } from "@/shared/logger";

/**
 * SMTP email via Nodemailer.
 * With no SMTP_HOST configured the message is written to the log instead of being
 * sent, so local development and CI never need a mail server.
 */
export class NodemailerSender implements EmailSender {
  private transporter: Transporter | null = null;

  get enabled() {
    return env().EMAIL_ENABLED;
  }

  private get smtpConfigured() {
    return Boolean(env().SMTP_HOST);
  }

  private transport(): Transporter {
    if (this.transporter) return this.transporter;
    const config = env();
    this.transporter = nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT,
      secure: config.SMTP_SECURE,
      auth: config.SMTP_USER ? { user: config.SMTP_USER, pass: config.SMTP_PASS } : undefined,
    });
    return this.transporter;
  }

  async send(message: EmailMessage): Promise<void> {
    const config = env();
    const to = Array.isArray(message.to) ? message.to.join(", ") : message.to;
    if (!this.enabled) return;

    if (!this.smtpConfigured) {
      logger.info("Email (not sent – SMTP not configured)", { to, subject: message.subject, preview: message.text.slice(0, 160) });
      return;
    }

    await this.transport().sendMail({
      from: config.EMAIL_FROM,
      replyTo: config.EMAIL_REPLY_TO || undefined,
      to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    logger.info("Email sent", { to, subject: message.subject });
  }
}

export const emailSender: EmailSender = new NodemailerSender();
