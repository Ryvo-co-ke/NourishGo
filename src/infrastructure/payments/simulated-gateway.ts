import type {
  InitializePaymentInput,
  PaymentGateway,
  PaymentIntent,
  PaymentVerification,
} from "@/domain/payment/payment-gateway";

/**
 * Local/demo adapter used when no Paystack key is configured.
 * It sends the buyer straight to the callback, which then verifies as paid.
 */
export class SimulatedGateway implements PaymentGateway {
  readonly name = "simulated";

  async initialize(input: InitializePaymentInput): Promise<PaymentIntent> {
    const url = new URL(input.callbackUrl);
    url.searchParams.set("reference", input.reference);
    return { reference: input.reference, authorizationUrl: `${url.pathname}${url.search}` };
  }

  async verify(reference: string): Promise<PaymentVerification> {
    return { reference, status: "success", amountCents: null, paidAt: new Date(), raw: { simulated: true } };
  }

  isValidWebhook(): boolean {
    return false;
  }
}
