import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPayPalWebhookSignature } from "@/lib/paypal";
import {
  isWebhookDuplicateError,
  paypalSubscriptionIdFromEvent,
  planCodeFromPayPalPlanId,
  subscriptionStatusByEvent,
  type PayPalWebhookEvent
} from "@/lib/paypal-webhook";
import { jsonError } from "@/lib/request";

const paymentEvents = new Set(["PAYMENT.SALE.COMPLETED", "PAYMENT.CAPTURE.COMPLETED"]);

export async function POST(request: Request) {
  const rawPayload = await request.text();

  try {
    const event = JSON.parse(rawPayload) as PayPalWebhookEvent;
    if (!event.id || !event.event_type) {
      return jsonError("Invalid PayPal webhook payload.", 400);
    }

    const verified = await verifyPayPalWebhookSignature({
      headers: request.headers,
      webhookEvent: event
    });
    if (!verified) {
      return jsonError("PayPal webhook signature verification failed.", 401);
    }

    try {
      await prisma.webhookEvent.create({
        data: {
          paypalEventId: event.id,
          eventType: event.event_type,
          resourceType: event.resource_type,
          rawPayload
        }
      });
    } catch (error) {
      if (isWebhookDuplicateError(error)) {
        return NextResponse.json({ ok: true, duplicate: true });
      }

      throw error;
    }

    const paypalSubscriptionId = paypalSubscriptionIdFromEvent(event);
    const subscription = paypalSubscriptionId
      ? await prisma.subscription.findUnique({
          where: { paypalSubscriptionId },
          include: { user: true }
        })
      : null;

    if (subscription && event.event_type in subscriptionStatusByEvent) {
      const status = subscriptionStatusByEvent[event.event_type];
      const planCode = planCodeFromPayPalPlanId(event.resource?.plan_id) ?? subscription.planCode;
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          status,
          planCode,
          cancelledAt: status === "CANCELLED" ? new Date() : undefined
        }
      });
      await prisma.billingEvent.create({
        data: {
          userId: subscription.userId,
          subscriptionId: subscription.id,
          paypalEventId: event.id,
          eventType: event.event_type,
          status,
          rawPayload
        }
      });
    } else if (subscription && paymentEvents.has(event.event_type)) {
      await prisma.billingEvent.create({
        data: {
          userId: subscription.userId,
          subscriptionId: subscription.id,
          paypalEventId: event.id,
          eventType: event.event_type,
          status: "COMPLETED",
          rawPayload
        }
      });
    }

    await prisma.webhookEvent.update({
      where: { paypalEventId: event.id },
      data: { processed: true, processedAt: new Date() }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError("Unable to process PayPal webhook.", 400, error);
  }
}
