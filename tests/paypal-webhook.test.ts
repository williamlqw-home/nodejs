import { describe, expect, it } from "vitest";
import { isWebhookDuplicateError, planCodeFromPayPalPlanId } from "@/lib/paypal-webhook";

describe("PayPal webhook helpers", () => {
  it("recognizes Prisma unique constraint errors as idempotent duplicates", () => {
    expect(isWebhookDuplicateError({ code: "P2002" })).toBe(true);
    expect(isWebhookDuplicateError({ code: "P2025" })).toBe(false);
  });

  it("maps configured PayPal plan IDs to internal plan codes", () => {
    process.env.PAYPAL_PLAN_STARTER_ID = "P-STARTER";
    process.env.PAYPAL_PLAN_PRO_ID = "P-PRO";
    process.env.PAYPAL_PLAN_BUSINESS_ID = "P-BUSINESS";

    expect(planCodeFromPayPalPlanId("P-STARTER")).toBe("STARTER");
    expect(planCodeFromPayPalPlanId("P-PRO")).toBe("PRO");
    expect(planCodeFromPayPalPlanId("P-BUSINESS")).toBe("BUSINESS");
    expect(planCodeFromPayPalPlanId("P-UNKNOWN")).toBeNull();
  });
});
