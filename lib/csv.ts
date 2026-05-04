import Papa from "papaparse";
import type { CsvColumnMap, CsvField, ImportableOrder, OrderStatus } from "@/lib/types";

export const MAX_CSV_FILE_SIZE = 2 * 1024 * 1024;

export const CSV_FIELDS: CsvField[] = [
  "orderId",
  "date",
  "sku",
  "productName",
  "quantity",
  "grossRevenue",
  "sellerDiscount",
  "platformFee",
  "transactionFee",
  "shippingFee",
  "shippingSubsidy",
  "adsCost",
  "affiliateFee",
  "refundAmount",
  "status"
];

export const CSV_ALIASES: Record<CsvField, string[]> = {
  orderId: ["orderId", "order_id", "order id", "Order ID", "order_number"],
  date: ["date", "order_date", "Order Date", "created_at"],
  sku: ["sku", "SKU", "seller_sku", "Seller SKU"],
  productName: ["product_name", "product name", "Product Name", "item_name"],
  quantity: ["quantity", "qty", "Quantity"],
  grossRevenue: ["gross_revenue", "sales", "revenue", "item_price", "paid_amount"],
  sellerDiscount: ["seller_discount", "discount", "voucher", "seller_voucher"],
  platformFee: ["platform_fee", "commission_fee", "marketplace_fee"],
  transactionFee: ["transaction_fee", "payment_fee"],
  shippingFee: ["shipping_fee", "shipping"],
  shippingSubsidy: ["shipping_subsidy", "free_shipping_fee"],
  adsCost: ["ads_cost", "advertising_cost"],
  affiliateFee: ["affiliate_fee", "affiliate_commission"],
  refundAmount: ["refund_amount", "refund"],
  status: ["status", "order_status"]
};

export type CsvValidationError = {
  row: number;
  field?: CsvField;
  message: string;
};

export type ParsedCsv = {
  headers: string[];
  suggestedMapping: CsvColumnMap;
  rows: ImportableOrder[];
  previewRows: Record<string, string>[];
  errors: CsvValidationError[];
};

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function sanitizeCell(value: unknown, maxLength = 500): string {
  const raw = String(value ?? "")
    .replace(/\0/g, "")
    .trim()
    .slice(0, maxLength);

  return /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
}

export function suggestColumnMap(headers: string[]): CsvColumnMap {
  const normalized = new Map(headers.map((header) => [normalizeHeader(header), header]));
  const map: CsvColumnMap = {};

  for (const field of CSV_FIELDS) {
    for (const alias of CSV_ALIASES[field]) {
      const match = normalized.get(normalizeHeader(alias));
      if (match) {
        map[field] = match;
        break;
      }
    }
  }

  return map;
}

function parseNumber(value: string | undefined): number {
  if (!value) {
    return 0;
  }

  const normalized = value
    .replace(/RM/gi, "")
    .replace(/,/g, "")
    .replace(/\s/g, "")
    .trim();

  if (/^\(.+\)$/.test(normalized)) {
    return -Number(normalized.slice(1, -1)) || 0;
  }

  return Number(normalized) || 0;
}

function parseQuantity(value: string | undefined): number | null {
  const quantity = Number.parseInt(value ?? "", 10);
  return Number.isFinite(quantity) && quantity > 0 ? quantity : null;
}

function parseDate(value: string | undefined): Date | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  const localDate = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (localDate) {
    const day = Number(localDate[1]);
    const month = Number(localDate[2]);
    const year = Number(localDate[3]);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function normalizeStatus(value: string | undefined): OrderStatus {
  const normalized = (value ?? "").trim().toUpperCase();
  if (["REFUNDED", "RETURNED", "RETURN"].includes(normalized)) {
    return "REFUNDED";
  }
  if (["CANCELLED", "CANCELED", "VOID"].includes(normalized)) {
    return "CANCELLED";
  }
  if (["PENDING", "PROCESSING", "UNPAID"].includes(normalized)) {
    return "PENDING";
  }
  return "COMPLETED";
}

function rowToRecord(headers: string[], row: unknown[]): Record<string, string> {
  return Object.fromEntries(
    headers.map((header, index) => [header, sanitizeCell(row[index], header.length > 80 ? 80 : 500)])
  );
}

function getMappedValue(record: Record<string, string>, map: CsvColumnMap, field: CsvField) {
  const header = map[field];
  return header ? record[header] : undefined;
}

export function parseCsvText(csvText: string, columnMap?: CsvColumnMap): ParsedCsv {
  const result = Papa.parse<string[]>(csvText, {
    skipEmptyLines: "greedy"
  });

  const parseErrors = result.errors.map((error) => ({
    row: error.row ?? 0,
    message: error.message
  }));

  const [rawHeaders, ...rawRows] = result.data;
  const headers = (rawHeaders ?? []).map((header) => sanitizeCell(header, 120)).filter(Boolean);
  const suggestedMapping = { ...suggestColumnMap(headers), ...(columnMap ?? {}) };
  const errors: CsvValidationError[] = [...parseErrors];
  const rows: ImportableOrder[] = [];
  const previewRows: Record<string, string>[] = [];

  rawRows.slice(0, 10).forEach((row) => previewRows.push(rowToRecord(headers, row)));

  rawRows.forEach((row, index) => {
    const rowNumber = index + 2;
    const record = rowToRecord(headers, row);
    const orderId = sanitizeCell(getMappedValue(record, suggestedMapping, "orderId"), 120);
    const skuValue = sanitizeCell(getMappedValue(record, suggestedMapping, "sku"), 120);
    const productNameValue = sanitizeCell(
      getMappedValue(record, suggestedMapping, "productName"),
      240
    );
    const orderDate = parseDate(getMappedValue(record, suggestedMapping, "date"));
    const quantity = parseQuantity(getMappedValue(record, suggestedMapping, "quantity"));
    const grossRevenue = parseNumber(getMappedValue(record, suggestedMapping, "grossRevenue"));
    const rowErrors: CsvValidationError[] = [];

    if (!orderId) {
      rowErrors.push({ row: rowNumber, field: "orderId", message: "Order ID is required" });
    }
    if (!orderDate) {
      rowErrors.push({ row: rowNumber, field: "date", message: "Valid order date is required" });
    }
    if (!skuValue && !productNameValue) {
      rowErrors.push({
        row: rowNumber,
        field: "sku",
        message: "SKU or product name is required"
      });
    }
    if (!quantity) {
      rowErrors.push({ row: rowNumber, field: "quantity", message: "Quantity must be greater than 0" });
    }
    if (grossRevenue <= 0) {
      rowErrors.push({
        row: rowNumber,
        field: "grossRevenue",
        message: "Gross revenue must be greater than 0"
      });
    }

    if (rowErrors.length) {
      errors.push(...rowErrors);
      return;
    }

    const validOrderDate = orderDate;
    const validQuantity = quantity;
    if (!validOrderDate || !validQuantity) {
      return;
    }

    rows.push({
      orderId,
      orderDate: validOrderDate,
      sku: skuValue || productNameValue,
      productName: productNameValue || skuValue,
      quantity: validQuantity,
      grossRevenue,
      sellerDiscount: parseNumber(getMappedValue(record, suggestedMapping, "sellerDiscount")),
      platformFee: parseNumber(getMappedValue(record, suggestedMapping, "platformFee")),
      transactionFee: parseNumber(getMappedValue(record, suggestedMapping, "transactionFee")),
      shippingFee: parseNumber(getMappedValue(record, suggestedMapping, "shippingFee")),
      shippingSubsidy: parseNumber(getMappedValue(record, suggestedMapping, "shippingSubsidy")),
      adsCost: parseNumber(getMappedValue(record, suggestedMapping, "adsCost")),
      affiliateFee: parseNumber(getMappedValue(record, suggestedMapping, "affiliateFee")),
      refundAmount: parseNumber(getMappedValue(record, suggestedMapping, "refundAmount")),
      status: normalizeStatus(getMappedValue(record, suggestedMapping, "status"))
    });
  });

  return {
    headers,
    suggestedMapping,
    rows,
    previewRows,
    errors
  };
}

export function toCsv(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) {
    return "";
  }

  const headers = Object.keys(rows[0]);
  const safeRows = rows.map((row) =>
    Object.fromEntries(
      headers.map((header) => {
        const value = row[header];
        const stringValue = value instanceof Date ? value.toISOString() : String(value ?? "");
        return [header, /^[=+\-@]/.test(stringValue) ? `'${stringValue}` : stringValue];
      })
    )
  );

  return Papa.unparse(safeRows, { columns: headers });
}
