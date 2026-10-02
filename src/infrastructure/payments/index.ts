import type { PaymentGateway } from "@/domain/payment/payment-gateway";
import { env } from "@/shared/config/env";
import { Errors } from "@/shared/errors";
import { PaystackGateway } from "./paystack-gateway";
import { SimulatedGateway } from "./simulated-gateway";

let gateway: PaymentGateway | null = null;

/** Picks the payment adapter from configuration. Callers only see the PaymentGateway port. */
export function getPaymentGateway(): PaymentGateway {
  if (gateway) return gateway;
  const config = env();
  if (config.PAYMENT_PROVIDER === "paystack" && config.PAYSTACK_SECRET_KEY) {
    gateway = new PaystackGateway(config.PAYSTACK_SECRET_KEY, config.PAYSTACK_BASE_URL);
  } else if (config.PAYMENT_ALLOW_SIMULATION || config.NODE_ENV !== "production") {
    gateway = new SimulatedGateway();
  } else {
    throw Errors.external("Payments are not configured. Set PAYSTACK_SECRET_KEY.");
  }
  return gateway;
}
