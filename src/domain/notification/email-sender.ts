export interface EmailMessage {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
}

/** Port for outbound email. Nodemailer is the first adapter. */
export interface EmailSender {
  readonly enabled: boolean;
  send(message: EmailMessage): Promise<void>;
}
