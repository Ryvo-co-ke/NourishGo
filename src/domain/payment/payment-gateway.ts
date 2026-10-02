export const PAYMENT_STATUSES = ["initialized", "success", "failed", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface InitializePaymentInput {
  reference: string;
  email: string;
  amountCents: number;
  currency: string;
  callbackUrl: string;
  metadata: Record<string, string>;
}

export interface PaymentIntent {
  reference: string;
  authorizationUrl: string;
}

export interface PaymentVerification {
  reference: string;
  status: Exclude<PaymentStatus, "initialized" | "refunded">;
  /** null when the provider does not report an amount (simulated gateway). */
  amountCents: number | null;
  paidAt: Date | null;
  raw: unknown;
}

/**
 * Port for any payment provider. Paystack is the first adapter; M-Pesa
 * Daraja can be added later without touching reservations or dashboards.
 */
export interface PaymentGateway {
  readonly name: string;
  initialize(input: InitializePaymentInput): Promise<PaymentIntent>;
  verify(reference: string): Promise<PaymentVerification>;
  isValidWebhook(rawBody: string, signature: string | null): boolean;
}
