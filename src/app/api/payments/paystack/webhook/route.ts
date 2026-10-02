import { ok, route } from "@/shared/http/api";
import { paymentService } from "@/modules/payment";

/** Paystack signs the raw body with HMAC-SHA512; we must read it untouched. */
export const POST = route(
  async (request) => {
    const rawBody = await request.text();
    await paymentService.handleWebhook(rawBody, request.headers.get("x-paystack-signature"));
    return ok({ received: true });
  },
  { verifyOrigin: false },
);
