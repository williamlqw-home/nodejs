import { describe, expect, it } from "vitest";
import { evaluateImportAllowance } from "@/lib/subscription";

describe("subscription import limits", () => {
  it("allows rows within the monthly limit", () => {
    const result = evaluateImportAllowance({
      monthlyOrderLimit: 500,
      used: 125,
      incomingRows: 200,
      planName: "Starter"
    });

    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(375);
  });

  it("blocks rows that exceed the remaining monthly allowance", () => {
    const result = evaluateImportAllowance({
      monthlyOrderLimit: 20,
      used: 19,
      incomingRows: 2,
      planName: "Free Demo"
    });

    expect(result.allowed).toBe(false);
    expect(result.message).toContain("Free Demo allows 20 imported orders");
  });
});
