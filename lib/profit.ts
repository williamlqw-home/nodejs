import { roundCurrency } from "@/lib/money";

export type ProfitInput = {
  grossRevenue: number;
  sellerDiscount?: number;
  platformFee?: number;
  transactionFee?: number;
  shippingSubsidy?: number;
  adsCost?: number;
  affiliateFee?: number;
  refundAmount?: number;
  productUnitCost?: number;
  packagingUnitCost?: number;
  quantity: number;
};

export type ProfitResult = {
  productCost: number;
  packagingCost: number;
  netProfit: number;
  marginPercent: number;
  costMissing: boolean;
};

export function calculateProfit(input: ProfitInput): ProfitResult {
  const quantity = Number.isFinite(input.quantity) && input.quantity > 0 ? input.quantity : 1;
  const productUnitCost = input.productUnitCost ?? 0;
  const packagingUnitCost = input.packagingUnitCost ?? 0;
  const productCost = roundCurrency(productUnitCost * quantity);
  const packagingCost = roundCurrency(packagingUnitCost * quantity);
  const netProfit = roundCurrency(
    input.grossRevenue -
      (input.sellerDiscount ?? 0) -
      (input.platformFee ?? 0) -
      (input.transactionFee ?? 0) -
      (input.shippingSubsidy ?? 0) -
      (input.adsCost ?? 0) -
      (input.affiliateFee ?? 0) -
      (input.refundAmount ?? 0) -
      productCost -
      packagingCost
  );
  const marginPercent =
    input.grossRevenue > 0 ? roundCurrency((netProfit / input.grossRevenue) * 100) : 0;

  return {
    productCost,
    packagingCost,
    netProfit,
    marginPercent,
    costMissing: input.productUnitCost === undefined || input.packagingUnitCost === undefined
  };
}
