import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { cancelPayPalSubscription } from "@/lib/paypal";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, jsonError } from "@/lib/request";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireApiUser();
    const subscription = await prisma.subscription.findUnique({ where: { userId: user.id } });

    if (!subscription?.paypalSubscriptionId) {
      return jsonError("No active PayPal subscription is connected.", 400);
    }

    if (!subscription.paypalSubscriptionId.startsWith("I-DEMO")) {
      await cancelPayPalSubscription(subscription.paypalSubscriptionId, "Cancelled from ProfitPilot account page");
    }

    const updated = await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date()
      }
    });

    await prisma.billingEvent.create({
      data: {
        userId: user.id,
        subscriptionId: subscription.id,
        eventType: "SUBSCRIPTION.CANCELLED_FROM_APP",
        status: "CANCELLED",
        rawPayload: JSON.stringify({ local: subscription.paypalSubscriptionId.startsWith("I-DEMO") })
      }
    });

    return NextResponse.json({ ok: true, subscription: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return jsonError("Authentication required.", 401);
    }
    if (error instanceof Error && error.message === "Cross-origin request blocked") {
      return jsonError(error.message, 403);
    }

    return jsonError("Unable to cancel subscription.", 400, error);
  }
}
