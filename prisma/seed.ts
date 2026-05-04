import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/password";
import { calculateProfit } from "../lib/profit";
import { ensurePlans } from "../lib/subscription";

const prisma = new PrismaClient();

async function main() {
  await ensurePlans(prisma);

  const email = "demo@profitpilot.test";
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    await prisma.order.deleteMany({ where: { userId: existing.id } });
    await prisma.productCost.deleteMany({ where: { userId: existing.id } });
    await prisma.shop.deleteMany({ where: { userId: existing.id } });
    await prisma.csvImport.deleteMany({ where: { userId: existing.id } });
    await prisma.billingEvent.deleteMany({ where: { userId: existing.id } });
    await prisma.subscription.deleteMany({ where: { userId: existing.id } });
  }

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: "Demo Seller",
      passwordHash: await hashPassword("password123")
    },
    create: {
      email,
      name: "Demo Seller",
      passwordHash: await hashPassword("password123")
    }
  });

  await prisma.subscription.create({
    data: {
      userId: user.id,
      planCode: "PRO",
      status: "ACTIVE",
      paypalSubscriptionId: "I-DEMO-PROFITPILOT",
      payerEmail: email,
      activatedAt: new Date("2026-04-01T00:00:00.000Z")
    }
  });

  const shopee = await prisma.shop.create({
    data: { userId: user.id, marketplace: "SHOPEE", name: "Shopee Main" }
  });
  const lazada = await prisma.shop.create({
    data: { userId: user.id, marketplace: "LAZADA", name: "Lazada Mall" }
  });
  const tiktok = await prisma.shop.create({
    data: { userId: user.id, marketplace: "TIKTOK", name: "TikTok Shop" }
  });

  await prisma.productCost.createMany({
    data: [
      {
        userId: user.id,
        marketplace: "SHOPEE",
        sku: "SKIN-GLW-30",
        productName: "Glow Serum 30ml",
        productCost: 18,
        packagingCost: 1.2,
        defaultShippingSubsidy: 2.5,
        defaultAdsCost: 1.8
      },
      {
        userId: user.id,
        marketplace: "LAZADA",
        sku: "KITCH-MAT-L",
        productName: "Anti Slip Kitchen Mat",
        productCost: 22,
        packagingCost: 2.1,
        defaultShippingSubsidy: 3,
        defaultAdsCost: 2.4
      },
      {
        userId: user.id,
        marketplace: "TIKTOK",
        sku: "BAG-ORG-SET",
        productName: "Travel Organizer Set",
        productCost: 11.5,
        packagingCost: 1.5,
        defaultShippingSubsidy: 2,
        defaultAdsCost: 3.1
      },
      {
        userId: user.id,
        marketplace: "SHOPEE",
        sku: "PET-BOWL-S",
        productName: "Stainless Pet Bowl",
        productCost: 8,
        packagingCost: 1,
        defaultShippingSubsidy: 1.5,
        defaultAdsCost: 0.8
      }
    ]
  });

  const products = await prisma.productCost.findMany({ where: { userId: user.id } });
  const productBySku = new Map(products.map((product) => [`${product.marketplace}:${product.sku}`, product]));
  const orders = [
    {
      shopId: shopee.id,
      marketplace: "SHOPEE",
      orderId: "SP-1001",
      orderDate: "2026-04-04",
      sku: "SKIN-GLW-30",
      productName: "Glow Serum 30ml",
      quantity: 2,
      grossRevenue: 118,
      sellerDiscount: 8,
      platformFee: 8.4,
      transactionFee: 2.2,
      shippingFee: 5,
      affiliateFee: 0,
      refundAmount: 0,
      status: "COMPLETED"
    },
    {
      shopId: lazada.id,
      marketplace: "LAZADA",
      orderId: "LZ-2201",
      orderDate: "2026-04-08",
      sku: "KITCH-MAT-L",
      productName: "Anti Slip Kitchen Mat",
      quantity: 1,
      grossRevenue: 79,
      sellerDiscount: 5,
      platformFee: 6.2,
      transactionFee: 1.7,
      shippingFee: 6,
      affiliateFee: 0,
      refundAmount: 0,
      status: "COMPLETED"
    },
    {
      shopId: tiktok.id,
      marketplace: "TIKTOK",
      orderId: "TT-9011",
      orderDate: "2026-04-12",
      sku: "BAG-ORG-SET",
      productName: "Travel Organizer Set",
      quantity: 3,
      grossRevenue: 105,
      sellerDiscount: 6,
      platformFee: 7.5,
      transactionFee: 2.8,
      shippingFee: 7,
      affiliateFee: 4.2,
      refundAmount: 0,
      status: "COMPLETED"
    },
    {
      shopId: shopee.id,
      marketplace: "SHOPEE",
      orderId: "SP-1002",
      orderDate: "2026-04-19",
      sku: "PET-BOWL-S",
      productName: "Stainless Pet Bowl",
      quantity: 4,
      grossRevenue: 76,
      sellerDiscount: 8,
      platformFee: 5.1,
      transactionFee: 1.6,
      shippingFee: 4,
      affiliateFee: 0,
      refundAmount: 0,
      status: "COMPLETED"
    },
    {
      shopId: tiktok.id,
      marketplace: "TIKTOK",
      orderId: "TT-9012",
      orderDate: "2026-04-22",
      sku: "BAG-ORG-SET",
      productName: "Travel Organizer Set",
      quantity: 1,
      grossRevenue: 35,
      sellerDiscount: 3,
      platformFee: 2.7,
      transactionFee: 1.1,
      shippingFee: 5,
      affiliateFee: 1.9,
      refundAmount: 35,
      status: "REFUNDED"
    },
    {
      shopId: shopee.id,
      marketplace: "SHOPEE",
      orderId: "SP-1003",
      orderDate: "2026-05-01",
      sku: "UNKNOWN-SKU",
      productName: "New Test Product",
      quantity: 1,
      grossRevenue: 49,
      sellerDiscount: 0,
      platformFee: 3.9,
      transactionFee: 1.2,
      shippingFee: 4,
      affiliateFee: 0,
      refundAmount: 0,
      status: "COMPLETED"
    }
  ];

  for (const order of orders) {
    const product = productBySku.get(`${order.marketplace}:${order.sku}`);
    const profit = calculateProfit({
      ...order,
      shippingSubsidy: product?.defaultShippingSubsidy ?? 0,
      adsCost: product?.defaultAdsCost ?? 0,
      productUnitCost: product?.productCost,
      packagingUnitCost: product?.packagingCost
    });

    await prisma.order.create({
      data: {
        userId: user.id,
        shopId: order.shopId,
        marketplace: order.marketplace,
        orderId: order.orderId,
        orderDate: new Date(`${order.orderDate}T00:00:00.000Z`),
        sku: order.sku,
        productName: order.productName,
        quantity: order.quantity,
        grossRevenue: order.grossRevenue,
        sellerDiscount: order.sellerDiscount,
        platformFee: order.platformFee,
        transactionFee: order.transactionFee,
        shippingFee: order.shippingFee,
        shippingSubsidy: product?.defaultShippingSubsidy ?? 0,
        adsCost: product?.defaultAdsCost ?? 0,
        affiliateFee: order.affiliateFee,
        refundAmount: order.refundAmount,
        productCost: profit.productCost,
        packagingCost: profit.packagingCost,
        netProfit: profit.netProfit,
        marginPercent: profit.marginPercent,
        costMissing: profit.costMissing,
        status: order.status
      }
    });
  }

  await prisma.csvImport.create({
    data: {
      userId: user.id,
      marketplace: "SHOPEE",
      fileName: "demo-seed.csv",
      rowsImported: orders.length,
      rowsSkipped: 0
    }
  });

  await prisma.billingEvent.create({
    data: {
      userId: user.id,
      subscriptionId: (await prisma.subscription.findUniqueOrThrow({ where: { userId: user.id } })).id,
      paypalEventId: "DEMO-BILLING-ACTIVATED",
      eventType: "BILLING.SUBSCRIPTION.ACTIVATED",
      status: "ACTIVE",
      rawPayload: JSON.stringify({ demo: true })
    }
  });

  console.log("Seeded demo@profitpilot.test / password123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
