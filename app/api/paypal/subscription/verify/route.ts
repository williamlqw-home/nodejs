import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fetchPayPalSubscription, subscriptionStatusAllowsActivation } from "@/lib/paypal";
import { getPayPalPlanId } from "@/lib/plans";
import { activateUserPlan } from "@/lib/subscription";
import { assertSameOrigin, jsonError } from "@/lib/request";
import { subscriptionVerifySchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireApiUser();
    const body = subscriptionVerifySchema.parse(await request.json());
    const expectedPlanId = getPayPalPlanId(body.planCode);

    if (!expectedPlanId) {
      return jsonError("PayPal plan ID is not configured for this plan.", 500);
    }

    const subscription = await fetchPayPalSubscription(body.subscriptionID);
    if (subscription.id !== body.subscriptionID) {
      return jsonError("PayPal subscription ID mismatch.", 400);
    }
    if (subscription.plan_id !== expectedPlanId) {
      return jsonError("PayPal subscription plan does not match selected tier.", 400);
    }
    if (!subscriptionStatusAllowsActivation(subscription.status)) {
      return jsonError(`Subscription is ${subscription.status}, not active yet.`, 402);
    }

    const updated = await activateUserPlan({
      userId: user.id,
      planCode: body.planCode,
      status: subscription.status,
      paypalSubscriptionId: subscription.id,
      payerEmail: subscription.subscriber?.email_address ?? null
    });

    await prisma.billingEvent.upsert({
      where: { paypalEventId: `VERIFY-${subscription.id}` },
      update: {
        userId: user.id,
        subscriptionId: updated.id,
        eventType: "SUBSCRIPTION.VERIFIED",
        status: subscription.status,
        rawPayload: JSON.stringify(subscription)
      },
      create: {
        userId: user.id,
        subscriptionId: updated.id,
        paypalEventId: `VERIFY-${subscription.id}`,
        eventType: "SUBSCRIPTION.VERIFIED",
        status: subscription.status,
        rawPayload: JSON.stringify(subscription)
      }
    });

    return NextResponse.json({
      ok: true,
      subscription: {
        id: updated.id,
        planCode: updated.planCode,
        status: updated.status,
        paypalSubscriptionId: updated.paypalSubscriptionId
      }
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return jsonError("Authentication required.", 401);
    }
    if (error instanceof Error && error.message === "Cross-origin request blocked") {
      return jsonError(error.message, 403);
    }

    return jsonError("Unable to verify PayPal subscription.", 400, error);
  }
}
