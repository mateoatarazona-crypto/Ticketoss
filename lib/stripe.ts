import Stripe from "stripe";

const apiVersion: Stripe.LatestApiVersion = "2025-09-30.clover";

const secretKey = process.env.STRIPE_SECRET_KEY;

export const stripe = secretKey
  ? new Stripe(secretKey, {
      apiVersion,
    })
  : null;

export function requireStripe() {
  if (!stripe) {
    throw new Error("Stripe secret key is not configured");
  }

  return stripe;
}

export type StripeMetadata = Record<string, string | number | boolean>;

export function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
