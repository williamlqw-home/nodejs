import type { CsvValidationError, ParsedCsv } from "@/lib/csv";
import { parseCsvText } from "@/lib/csv";
import { calculateProfit } from "@/lib/profit";
import { prisma } from "@/lib/prisma";
import { assertImportAllowance, ensureShopForMarketplace } from "@/lib/subscription";
import type { CsvColumnMap, Marketplace } from "@/lib/types";

export type ImportSummary = {
  rowsImported: number;
  rowsSkipped: number;
  validationErrors: CsvValidationError[];
  duplicateOrderIds: string[];
  costMissingCount: number;
  limitError?: string;
};

export function previewOrdersCsv(csvText: string, columnMap?: CsvColumnMap): ParsedCsv {
  return parseCsvText(csvText, columnMap);
}

export async function importOrdersCsv(params: {
  userId: string;
  marketplace: Marketplace;
  fileName: string;
  csvText: string;
  columnMap?: CsvColumnMap;
}): Promise<ImportSummary> {
  const parsed = parseCsvText(params.csvText, params.columnMap);
  const allowance = await assertImportAllowance(params.userId, parsed.rows.length);

  if (!allowance.allowed) {
    return {
      rowsImported: 0,
      rowsSkipped: parsed.rows.length,
      validationErrors: parsed.errors,
      duplicateOrderIds: [],
      costMissingCount: 0,
      limitError: allowance.message ?? "Import limit reached."
    };
  }

  const { shop, error } = await ensureShopForMarketplace(params.userId, params.marketplace);
  if (!shop) {
    return {
      rowsImported: 0,
      rowsSkipped: parsed.rows.length,
      validationErrors: parsed.errors,
      duplicateOrderIds: [],
      costMissingCount: 0,
      limitError: error ?? "Unable to create shop for this marketplace."
    };
  }

  const existingOrders = await prisma.order.findMany({
    where: {
      userId: params.userId,
      marketplace: params.marketplace,
      orderId: { in: parsed.rows.map((row) => row.orderId) }
    },
    select: { orderId: true }
  });
  const duplicates = new Set(existingOrders.map((order) => order.orderId));
  const seenInFile = new Set<string>();

  const productCosts = await prisma.productCost.findMany({
    where: {
      userId: params.userId,
      marketplace: params.marketplace,
      sku: { in: parsed.rows.map((row) => row.sku) },
      active: true
    }
  });
  const productBySku = new Map(productCosts.map((product) => [product.sku, product]));
  let rowsImported = 0;
  let costMissingCount = 0;

  await prisma.$transaction(async (tx) => {
    for (const row of parsed.rows) {
      if (duplicates.has(row.orderId) || seenInFile.has(row.orderId)) {
        duplicates.add(row.orderId);
        continue;
      }
      seenInFile.add(row.orderId);

      const cost = productBySku.get(row.sku);
      const profit = calculateProfit({
        ...row,
        shippingSubsidy: row.shippingSubsidy || cost?.defaultShippingSubsidy || 0,
        adsCost: row.adsCost || cost?.defaultAdsCost || 0,
        productUnitCost: cost?.productCost,
        packagingUnitCost: cost?.packagingCost
      });

      if (profit.costMissing) {
        costMissingCount += 1;
      }

      await tx.order.create({
        data: {
          userId: params.userId,
          shopId: shop.id,
          marketplace: params.marketplace,
          orderId: row.orderId,
          orderDate: row.orderDate,
          sku: row.sku,
          productName: row.productName,
          quantity: row.quantity,
          grossRevenue: row.grossRevenue,
          sellerDiscount: row.sellerDiscount,
          platformFee: row.platformFee,
          transactionFee: row.transactionFee,
          shippingFee: row.shippingFee,
          shippingSubsidy: row.shippingSubsidy || cost?.defaultShippingSubsidy || 0,
          adsCost: row.adsCost || cost?.defaultAdsCost || 0,
          affiliateFee: row.affiliateFee,
          refundAmount: row.refundAmount,
          productCost: profit.productCost,
          packagingCost: profit.packagingCost,
          netProfit: profit.netProfit,
          marginPercent: profit.marginPercent,
          costMissing: profit.costMissing,
          status: row.status
        }
      });
      rowsImported += 1;
    }

    const duplicateOrderIds = [...duplicates];
    await tx.csvImport.create({
      data: {
        userId: params.userId,
        marketplace: params.marketplace,
        fileName: params.fileName,
        rowsImported,
        rowsSkipped: parsed.errors.length + duplicateOrderIds.length,
        errors: parsed.errors.length ? JSON.stringify(parsed.errors.slice(0, 50)) : null
      }
    });
  });

  return {
    rowsImported,
    rowsSkipped: parsed.errors.length + duplicates.size,
    validationErrors: parsed.errors,
    duplicateOrderIds: [...duplicates],
    costMissingCount
  };
}
