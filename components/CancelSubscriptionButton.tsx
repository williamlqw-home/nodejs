"use client";

import { useState } from "react";

export function CancelSubscriptionButton({ disabled }: { disabled?: boolean }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function cancelSubscription() {
    const confirmed = window.confirm("Cancel this PayPal subscription in ProfitPilot?");
    if (!confirmed) {
      return;
    }

    setLoading(true);
    setMessage("");
    const response = await fetch("/api/billing/cancel", { method: "POST" });
    const data = await response.json().catch(() => ({}));
    setLoading(false);

    if (!response.ok) {
      setMessage(data.error ?? "Unable to cancel subscription.");
      return;
    }

    setMessage("Subscription marked as cancelled.");
    window.location.reload();
  }

  return (
    <div>
      <button
        type="button"
        onClick={cancelSubscription}
        disabled={disabled || loading}
        className="focus-ring rounded-md border border-coral/40 bg-white px-4 py-2 font-bold text-coral hover:bg-coral hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Cancelling..." : "Cancel Subscription"}
      </button>
      {message ? <p className="mt-2 text-sm font-semibold text-coral">{message}</p> : null}
    </div>
  );
}
