import { createHmac, timingSafeEqual } from "node:crypto";
import type {
  InitializePaymentInput,
  PaymentGateway,
  PaymentIntent,
  PaymentVerification,
} from "@/domain/payment/payment-gateway";
import { Errors } from "@/shared/errors";

interface PaystackResponse<T> {
  status: boolean;
  message: string;
  data: T;
}

export class PaystackGateway implements PaymentGateway {
  readonly name = "paystack";

  constructor(
    private readonly secretKey: string,
    private readonly baseUrl: string,
  ) {}

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        "Content-Type": "application/json",
        ...init?.headers,
      },
      cache: "no-store",
    });
    const body = (await response.json().catch(() => null)) as PaystackResponse<T> | null;
    if (!response.ok || !body?.status) {
      throw Errors.external(body?.message ?? "Paystack request failed.");
    }
    return body.data;
  }

  async initialize(input: InitializePaymentInput): Promise<PaymentIntent> {
    const data = await this.request<{ authorization_url: string; reference: string }>(
      "/transaction/initialize",
      {
        method: "POST",
        body: JSON.stringify({
          email: input.email,
          amount: input.amountCents, // Paystack expects the currency sub-unit
          currency: input.currency,
          reference: input.reference,
          callback_url: input.callbackUrl,
          metadata: input.metadata,
        }),
      },
    );
    return { reference: data.reference, authorizationUrl: data.authorization_url };
  }

  async verify(reference: string): Promise<PaymentVerification> {
    const data = await this.request<{ status: string; amount: number; paid_at: string | null }>(
      `/transaction/verify/${encodeURIComponent(reference)}`,
    );
    return {
      reference,
      status: data.status === "success" ? "success" : "failed",
      amountCents: data.amount,
      paidAt: data.paid_at ? new Date(data.paid_at) : null,
      raw: data,
    };
  }

  isValidWebhook(rawBody: string, signature: string | null): boolean {
    if (!signature) return false;
    const expected = createHmac("sha512", this.secretKey).update(rawBody).digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    return a.length === b.length && timingSafeEqual(a, b);
  }
}
