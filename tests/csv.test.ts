import { describe, expect, it } from "vitest";
import { parseCsvText, suggestColumnMap, toCsv } from "@/lib/csv";

describe("CSV parser", () => {
  it("maps common marketplace aliases and defaults missing numeric fields to zero", () => {
    const csv = [
      "Order ID,Order Date,Seller SKU,Product Name,Quantity,paid_amount",
      "SP-1,2026-05-01,SKU-1,Test Product,2,88"
    ].join("\n");
    const parsed = parseCsvText(csv);

    expect(parsed.errors).toEqual([]);
    expect(parsed.rows[0]).toMatchObject({
      orderId: "SP-1",
      sku: "SKU-1",
      productName: "Test Product",
      quantity: 2,
      grossRevenue: 88,
      sellerDiscount: 0,
      platformFee: 0
    });
  });

  it("reports required field validation errors", () => {
    const parsed = parseCsvText("order_id,sku,quantity,paid_amount\n,SKU-1,0,0");

    expect(parsed.errors.map((error) => error.field)).toContain("orderId");
    expect(parsed.errors.map((error) => error.field)).toContain("date");
  });

  it("sanitizes formula-looking values when exporting", () => {
    const csv = toCsv([{ sku: "=SUM(A1:A2)", revenue: 10 }]);

    expect(csv).toContain("'=SUM");
  });

  it("suggests mappings from aliases", () => {
    expect(suggestColumnMap(["order_number", "created_at", "seller_sku"])).toMatchObject({
      orderId: "order_number",
      date: "created_at",
      sku: "seller_sku"
    });
  });
});
