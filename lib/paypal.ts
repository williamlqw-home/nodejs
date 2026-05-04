export type PayPalSubscription = {
  id: string;
  status: string;
  plan_id?: string;
  subscriber?: {
    email_address?: string;
    payer_id?: string;
    name?: {
      given_name?: string;
      surname?: string;
    };
  };
  create_time?: string;
  update_time?: string;
};

type PayPalAccessTokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

export function paypalBaseUrl() {
  return process.env.PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

function paypalCredentials() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("PayPal server credentials are not configured");
  }

  return { clientId, clientSecret };
}

export async function getPayPalAccessToken() {
  const { clientId, clientSecret } = paypalCredentials();
  const response = await fetch(`${paypalBaseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials",
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Unable to get PayPal access token: ${response.status}`);
  }

  const data = (await response.json()) as PayPalAccessTokenResponse;
  return data.access_token;
}

export async function fetchPayPalSubscription(subscriptionId: string) {
  const token = await getPayPalAccessToken();
  const response = await fetch(`${paypalBaseUrl()}/v1/billing/subscriptions/${subscriptionId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Unable to fetch PayPal subscription: ${response.status}`);
  }

  return (await response.json()) as PayPalSubscription;
}

export async function cancelPayPalSubscription(subscriptionId: string, reason: string) {
  const token = await getPayPalAccessToken();
  const response = await fetch(`${paypalBaseUrl()}/v1/billing/subscriptions/${subscriptionId}/cancel`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ reason }),
    cache: "no-store"
  });

  if (!response.ok && response.status !== 204) {
    throw new Error(`Unable to cancel PayPal subscription: ${response.status}`);
  }
}

export async function verifyPayPalWebhookSignature(params: {
  headers: Headers;
  webhookEvent: unknown;
}) {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) {
    throw new Error("PAYPAL_WEBHOOK_ID is not configured");
  }

  const token = await getPayPalAccessToken();
  const response = await fetch(`${paypalBaseUrl()}/v1/notifications/verify-webhook-signature`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      auth_algo: params.headers.get("paypal-auth-algo"),
      cert_url: params.headers.get("paypal-cert-url"),
      transmission_id: params.headers.get("paypal-transmission-id"),
      transmission_sig: params.headers.get("paypal-transmission-sig"),
      transmission_time: params.headers.get("paypal-transmission-time"),
      webhook_id: webhookId,
      webhook_event: params.webhookEvent
    }),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Unable to verify PayPal webhook signature: ${response.status}`);
  }

  const data = (await response.json()) as { verification_status: string };
  return data.verification_status === "SUCCESS";
}

export function subscriptionStatusAllowsActivation(status: string) {
  return ["ACTIVE", "APPROVED", "APPROVAL_PENDING"].includes(status);
}
