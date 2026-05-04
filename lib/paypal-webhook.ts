import type { PlanCode } from "@/lib/types";

export type PayPalWebhookEvent = {
  id?: string;
  event_type?: string;
  resource_type?: string;
  resource?: {
    id?: string;
    status?: string;
    plan_id?: string;
    billing_agreement_id?: string;
    custom_id?: string;
  };
};

export const subscriptionStatusByEvent: Record<string, string> = {
  "BILLING.SUBSCRIPTION.ACTIVATED": "ACTIVE",
  "BILLING.SUBSCRIPTION.CANCELLED": "CANCELLED",
  "BILLING.SUBSCRIPTION.SUSPENDED": "SUSPENDED",
  "BILLING.SUBSCRIPTION.EXPIRED": "EXPIRED",
  "BILLING.SUBSCRIPTION.PAYMENT.FAILED": "PAYMENT_FAILED"
};

export function planCodeFromPayPalPlanId(planId?: string | null): PlanCode | null {
  if (!planId) {
    return null;
  }

  const pairs: Array<[PlanCode, string | undefined]> = [
    ["STARTER", process.env.PAYPAL_PLAN_STARTER_ID],
    ["PRO", process.env.PAYPAL_PLAN_PRO_ID],
    ["BUSINESS", process.env.PAYPAL_PLAN_BUSINESS_ID]
  ];
  return pairs.find(([, configuredPlanId]) => configuredPlanId === planId)?.[0] ?? null;
}

export function isWebhookDuplicateError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

export function paypalSubscriptionIdFromEvent(event: PayPalWebhookEvent) {
  return event.resource?.id ?? event.resource?.billing_agreement_id ?? null;
}
