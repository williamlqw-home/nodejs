import type { Order } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type ProductSummary = {
  sku: string;
  productName: string;
  revenue: number;
  netProfit: number;
  quantity: number;
  orders: number;
  marginPercent: number;
  refundAmount: number;
};

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function monthKey(date: Date) {
  return date.toISOString().slice(0, 7);
}

export function summarizeProducts(orders: Order[]): ProductSummary[] {
  const bySku = new Map<string, ProductSummary>();

  for (const order of orders) {
    const current =
      bySku.get(order.sku) ??
      ({
        sku: order.sku,
        productName: order.productName,
        revenue: 0,
        netProfit: 0,
        quantity: 0,
        orders: 0,
        marginPercent: 0,
        refundAmount: 0
      } satisfies ProductSummary);

    current.revenue += order.grossRevenue;
    current.netProfit += order.netProfit;
    current.quantity += order.quantity;
    current.orders += 1;
    current.refundAmount += order.refundAmount;
    current.marginPercent = current.revenue > 0 ? (current.netProfit / current.revenue) * 100 : 0;
    bySku.set(order.sku, current);
  }

  return [...bySku.values()].sort((a, b) => b.netProfit - a.netProfit);
}

export async function getDashboardAnalytics(userId: string) {
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { orderDate: "asc" }
  });

  const totalRevenue = sum(orders.map((order) => order.grossRevenue));
  const netProfit = sum(orders.map((order) => order.netProfit));
  const refundAmount = sum(orders.map((order) => order.refundAmount));
  const marginPercent = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  const productSummaries = summarizeProducts(orders);
  const costMissingCount = orders.filter((order) => order.costMissing).length;

  const profitByMarketplace = [...orders.reduce((map, order) => {
    const current = map.get(order.marketplace) ?? { marketplace: order.marketplace, profit: 0, revenue: 0 };
    current.profit += order.netProfit;
    current.revenue += order.grossRevenue;
    map.set(order.marketplace, current);
    return map;
  }, new Map<string, { marketplace: string; profit: number; revenue: number }>()).values()];

  const trend = [...orders.reduce((map, order) => {
    const key = dateKey(order.orderDate);
    const current = map.get(key) ?? { date: key, profit: 0, revenue: 0 };
    current.profit += order.netProfit;
    current.revenue += order.grossRevenue;
    map.set(key, current);
    return map;
  }, new Map<string, { date: string; profit: number; revenue: number }>()).values()];

  return {
    totalRevenue,
    netProfit,
    marginPercent,
    totalOrders: orders.length,
    refundAmount,
    bestProduct: productSummaries[0] ?? null,
    worstProduct: productSummaries[productSummaries.length - 1] ?? null,
    topSkus: productSummaries.slice(0, 10),
    profitByMarketplace,
    trend,
    costMissingCount,
    orders
  };
}

export async function getMonthlyReport(userId: string, month = new Date()) {
  const start = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1));
  const end = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1));
  const orders = await prisma.order.findMany({
    where: {
      userId,
      orderDate: {
        gte: start,
        lt: end
      }
    },
    orderBy: { orderDate: "asc" }
  });
  const products = summarizeProducts(orders);
  const refundBySku = new Map<string, { refunds: number; orders: number }>();

  for (const order of orders) {
    const current = refundBySku.get(order.sku) ?? { refunds: 0, orders: 0 };
    current.orders += 1;
    if (order.refundAmount > 0 || order.status === "REFUNDED") {
      current.refunds += 1;
    }
    refundBySku.set(order.sku, current);
  }

  const negativeProfit = products.filter((product) => product.netProfit < 0);
  const lowMargin = products.filter((product) => product.marginPercent < 10);
  const highRefundRate = products.filter((product) => {
    const refunds = refundBySku.get(product.sku);
    return refunds ? refunds.refunds / refunds.orders >= 0.2 : false;
  });
  const bestProducts = products.slice(0, 5);
  const highRevenueLowProfit = [...products]
    .filter((product) => product.revenue > 0 && product.marginPercent < 15)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    month: monthKey(start),
    orders,
    products,
    negativeProfit,
    lowMargin,
    highRefundRate,
    bestProducts,
    highRevenueLowProfit
  };
}
