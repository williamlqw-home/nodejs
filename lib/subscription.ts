import { prisma } from "@/lib/prisma";
import { getPlan, PLAN_DEFINITIONS, isSubscriptionEntitled } from "@/lib/plans";
import type { Marketplace, PlanCode } from "@/lib/types";

export async function ensurePlans(client = prisma) {
  for (const plan of Object.values(PLAN_DEFINITIONS)) {
    await client.plan.upsert({
      where: { code: plan.code },
      update: {
        name: plan.name,
        priceMonthly: plan.priceMonthly,
        currency: plan.currency,
        shopLimit: plan.shopLimit,
        monthlyOrderLimit: plan.monthlyOrderLimit,
        features: plan.features.join("\n"),
        active: true
      },
      create: {
        code: plan.code,
        name: plan.name,
        priceMonthly: plan.priceMonthly,
        currency: plan.currency,
        shopLimit: plan.shopLimit,
        monthlyOrderLimit: plan.monthlyOrderLimit,
        features: plan.features.join("\n"),
        active: true
      }
    });
  }
}

export async function getEntitledPlanForUser(userId: string) {
  const subscription = await prisma.subscription.findUnique({
    where: { userId }
  });

  if (!subscription || !isSubscriptionEntitled(subscription.status)) {
    return getPlan("FREE");
  }

  return getPlan(subscription.planCode);
}

export async function getMonthlyOrderUsage(userId: string, date = new Date()) {
  const monthStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const nextMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));

  return prisma.order.count({
    where: {
      userId,
      createdAt: {
        gte: monthStart,
        lt: nextMonth
      }
    }
  });
}

export function evaluateImportAllowance(params: {
  monthlyOrderLimit: number;
  used: number;
  incomingRows: number;
  planName: string;
}) {
  const remaining = Math.max(params.monthlyOrderLimit - params.used, 0);

  if (params.incomingRows > remaining) {
    return {
      allowed: false,
      remaining,
      message: `${params.planName} allows ${params.monthlyOrderLimit.toLocaleString()} imported orders per month. You have ${remaining.toLocaleString()} remaining.`
    };
  }

  return {
    allowed: true,
    remaining,
    message: null
  };
}

export async function assertImportAllowance(userId: string, incomingRows: number) {
  const plan = await getEntitledPlanForUser(userId);
  const used = await getMonthlyOrderUsage(userId);
  const allowance = evaluateImportAllowance({
    monthlyOrderLimit: plan.monthlyOrderLimit,
    used,
    incomingRows,
    planName: plan.name
  });

  if (!allowance.allowed) {
    return {
      allowed: false,
      plan,
      used,
      remaining: allowance.remaining,
      message: allowance.message
    };
  }

  return {
    allowed: true,
    plan,
    used,
    remaining: allowance.remaining
  };
}

export async function ensureShopForMarketplace(userId: string, marketplace: Marketplace) {
  const existing = await prisma.shop.findFirst({
    where: { userId, marketplace }
  });

  if (existing) {
    return { shop: existing, error: null };
  }

  const plan = await getEntitledPlanForUser(userId);
  const shopCount = await prisma.shop.count({ where: { userId } });

  if (shopCount >= plan.shopLimit) {
    return {
      shop: null,
      error: `${plan.name} allows ${plan.shopLimit.toLocaleString()} shop${plan.shopLimit === 1 ? "" : "s"}. Upgrade to import another marketplace.`
    };
  }

  const shop = await prisma.shop.create({
    data: {
      userId,
      marketplace,
      name: `${marketplace[0]}${marketplace.slice(1).toLowerCase()} Shop`
    }
  });

  return { shop, error: null };
}

export async function activateUserPlan(params: {
  userId: string;
  planCode: PlanCode;
  status: string;
  paypalSubscriptionId?: string;
  payerEmail?: string | null;
}) {
  await ensurePlans();

  return prisma.subscription.upsert({
    where: { userId: params.userId },
    update: {
      planCode: params.planCode,
      status: params.status,
      paypalSubscriptionId: params.paypalSubscriptionId,
      payerEmail: params.payerEmail,
      activatedAt: isSubscriptionEntitled(params.status) ? new Date() : undefined
    },
    create: {
      userId: params.userId,
      planCode: params.planCode,
      status: params.status,
      paypalSubscriptionId: params.paypalSubscriptionId,
      payerEmail: params.payerEmail,
      activatedAt: isSubscriptionEntitled(params.status) ? new Date() : undefined
    }
  });
}
