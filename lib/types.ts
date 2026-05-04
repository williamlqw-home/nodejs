export const MARKETPLACES = ["SHOPEE", "LAZADA", "TIKTOK", "MANUAL"] as const;
export type Marketplace = (typeof MARKETPLACES)[number];

export const ORDER_STATUSES = ["COMPLETED", "REFUNDED", "CANCELLED", "PENDING"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type PlanCode = "FREE" | "STARTER" | "PRO" | "BUSINESS";

export type ImportableOrder = {
  orderId: string;
  orderDate: Date;
  sku: string;
  productName: string;
  quantity: number;
  grossRevenue: number;
  sellerDiscount: number;
  platformFee: number;
  transactionFee: number;
  shippingFee: number;
  shippingSubsidy: number;
  adsCost: number;
  affiliateFee: number;
  refundAmount: number;
  status: OrderStatus;
};

export type CsvField =
  | "orderId"
  | "date"
  | "sku"
  | "productName"
  | "quantity"
  | "grossRevenue"
  | "sellerDiscount"
  | "platformFee"
  | "transactionFee"
  | "shippingFee"
  | "shippingSubsidy"
  | "adsCost"
  | "affiliateFee"
  | "refundAmount"
  | "status";

export type CsvColumnMap = Partial<Record<CsvField, string>>;
