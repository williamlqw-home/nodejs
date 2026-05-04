import type { PlanCode } from "@/lib/types";

export type PlanDefinition = {
  code: PlanCode;
  name: string;
  priceMonthly: number;
  currency: "MYR";
  shopLimit: number;
  monthlyOrderLimit: number;
  paypalPlanEnv?: string;
  features: string[];
};

export const PLAN_DEFINITIONS: Record<PlanCode, PlanDefinition> = {
  FREE: {
    code: "FREE",
    name: "Free Demo",
    priceMonthly: 0,
    currency: "MYR",
    shopLimit: 1,
    monthlyOrderLimit: 20,
    features: [
      "Demo dashboard",
      "Import up to 20 orders",
      "Product cost tracking",
      "CSV upload preview"
    ]
  },
  STARTER: {
    code: "STARTER",
    name: "Starter",
    priceMonthly: 49,
    currency: "MYR",
    shopLimit: 1,
    monthlyOrderLimit: 500,
    paypalPlanEnv: "PAYPAL_PLAN_STARTER_ID",
    features: [
      "1 shop",
      "500 orders/month",
      "CSV upload",
      "Product cost tracking",
      "Profit dashboard"
    ]
  },
  PRO: {
    code: "PRO",
    name: "Pro",
    priceMonthly: 99,
    currency: "MYR",
    shopLimit: 3,
    monthlyOrderLimit: 3000,
    paypalPlanEnv: "PAYPAL_PLAN_PRO_ID",
    features: [
      "3 shops",
      "3,000 orders/month",
      "Multi-marketplace CSV upload",
      "Ads cost tracking",
      "Refund analysis",
      "Monthly report"
    ]
  },
  BUSINESS: {
    code: "BUSINESS",
    name: "Business",
    priceMonthly: 199,
    currency: "MYR",
    shopLimit: 100000,
    monthlyOrderLimit: 100000,
    paypalPlanEnv: "PAYPAL_PLAN_BUSINESS_ID",
    features: [
      "Unlimited shops",
      "Team-ready schema",
      "Export reports",
      "Priority support",
      "Advanced analytics"
    ]
  }
};

export function getPlan(code?: string | null): PlanDefinition {
  if (code && code in PLAN_DEFINITIONS) {
    return PLAN_DEFINITIONS[code as PlanCode];
  }

  return PLAN_DEFINITIONS.FREE;
}

export function getPayPalPlanId(code: PlanCode): string {
  const envName = PLAN_DEFINITIONS[code].paypalPlanEnv;
  return envName ? process.env[envName] ?? "" : "";
}

export function isPaidPlan(code: PlanCode): boolean {
  return code !== "FREE";
}

export function isSubscriptionEntitled(status?: string | null): boolean {
  return ["ACTIVE", "APPROVED", "APPROVAL_PENDING"].includes(status ?? "");
}
