"use client";

import { useEffect, useRef, useState } from "react";
import { loadScript } from "@paypal/paypal-js";
import type { PlanCode } from "@/lib/types";

type PricingClientProps = {
  planCode: Exclude<PlanCode, "FREE">;
  planId: string;
  clientId: string;
};

type PayPalSubscriptionActions = {
  subscription: {
    create: (input: { plan_id: string }) => Promise<string>;
  };
};

type PayPalApproveData = {
  subscriptionID?: string | null;
};

export function PricingClient({ planCode, planId, clientId }: PricingClientProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const renderedRef = useRef(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!clientId || !planId || renderedRef.current) {
      return;
    }

    let cancelled = false;

    async function renderButton() {
      const paypal = await loadScript({
        clientId,
        vault: true,
        intent: "subscription",
        components: "buttons"
      });

      if (cancelled || !paypal?.Buttons || !containerRef.current) {
        return;
      }

      renderedRef.current = true;
      paypal
        .Buttons({
          style: {
            shape: "rect",
            color: "gold",
            label: "subscribe",
            height: 42
          },
          createSubscription: (_data: unknown, actions: PayPalSubscriptionActions) =>
            actions.subscription.create({
              plan_id: planId
            }),
          onApprove: async (data: PayPalApproveData) => {
            if (!data.subscriptionID) {
              setMessage("PayPal did not return a subscription ID.");
              return;
            }
            setLoading(true);
            setMessage("Verifying subscription with PayPal...");
            const response = await fetch("/api/paypal/subscription/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                subscriptionID: data.subscriptionID,
                planCode
              })
            });
            const result = await response.json().catch(() => ({}));
            setLoading(false);

            if (!response.ok) {
              setMessage(result.error ?? "PayPal verification failed.");
              return;
            }

            setMessage("Subscription verified. Your account is active.");
            window.location.href = "/dashboard";
          },
          onError: () => {
            setMessage("PayPal could not start checkout. Check Sandbox configuration.");
          }
        })
        .render(containerRef.current);
    }

    renderButton().catch(() => {
      setMessage("Unable to load PayPal JavaScript SDK.");
    });

    return () => {
      cancelled = true;
    };
  }, [clientId, planCode, planId]);

  if (!clientId || !planId) {
    return (
      <div className="rounded-md border border-amber/30 bg-amber/10 px-3 py-2 text-sm text-ink">
        Configure PayPal Sandbox client and plan IDs in `.env` to enable checkout.
      </div>
    );
  }

  return (
    <div>
      <div ref={containerRef} className={loading ? "pointer-events-none opacity-70" : ""} />
      {message ? <p className="mt-3 text-sm font-semibold text-forest">{message}</p> : null}
    </div>
  );
}
