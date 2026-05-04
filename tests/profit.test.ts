import { describe, expect, it } from "vitest";
import { calculateProfit } from "@/lib/profit";

describe("calculateProfit", () => {
  it("subtracts discounts, fees, subsidies, ads, refunds, product cost, and packaging", () => {
    const result = calculateProfit({
      grossRevenue: 100,
      sellerDiscount: 5,
      platformFee: 7,
      transactionFee: 2,
      shippingSubsidy: 3,
      adsCost: 4,
      affiliateFee: 1,
      refundAmount: 10,
      productUnitCost: 12,
      packagingUnitCost: 1.5,
      quantity: 2
    });

    expect(result.productCost).toBe(24);
    expect(result.packagingCost).toBe(3);
    expect(result.netProfit).toBe(41);
    expect(result.marginPercent).toBe(41);
    expect(result.costMissing).toBe(false);
  });

  it("keeps importing viable when cost data is missing", () => {
    const result = calculateProfit({
      grossRevenue: 50,
      quantity: 1
    });

    expect(result.netProfit).toBe(50);
    expect(result.costMissing).toBe(true);
  });
});
