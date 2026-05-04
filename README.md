# ProfitPilot

ProfitPilot is a SaaS MVP for Shopee, Lazada, and TikTok Shop sellers who want a CSV-first profit dashboard. Sellers can sign up, subscribe with PayPal Sandbox, upload order CSV files, maintain SKU costs, and review profit analytics in Malaysian Ringgit.

ProfitPilot does not integrate with marketplace APIs, e-invoice systems, tax filing services, financial advice workflows, or government services.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- SQLite for local development, PostgreSQL-ready Prisma schema for production
- Custom email/password auth with bcrypt
- PayPal JavaScript SDK and PayPal Subscriptions API
- Recharts
- Zod
- PapaParse
- Vitest

## Local Setup

```bash
npm install
cp .env.example .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

PowerShell users may need `npm.cmd` instead of `npm` if script execution policy blocks `npm.ps1`.

## Database Migration

Local development uses SQLite by default:

```env
DATABASE_URL="file:./dev.db"
```

Create or update the local database:

```bash
npm run db:push
```

`db:push` runs Prisma normally and includes a SQLite-only fallback initializer for local machines where Prisma's schema engine cannot apply SQLite changes directly.

For a production PostgreSQL database, set `DATABASE_URL` to a PostgreSQL connection string and run Prisma migrations:

```bash
npm run db:migrate
```

## Seed Demo Data

```bash
npm run db:seed
```

Demo login:

- Email: `demo@profitpilot.test`
- Password: `password123`

The demo user has an active Pro subscription, seeded products, seeded orders, and a billing event.

## PayPal Sandbox App

1. Go to the PayPal Developer Dashboard.
2. Create or select a Sandbox REST app.
3. Copy the Sandbox client ID and secret.
4. Set both frontend and backend client IDs in `.env`:

```env
PAYPAL_ENV="sandbox"
NEXT_PUBLIC_PAYPAL_CLIENT_ID="your-sandbox-client-id"
PAYPAL_CLIENT_ID="your-sandbox-client-id"
PAYPAL_CLIENT_SECRET="your-sandbox-client-secret"
```

Do not commit `.env` or real secrets.

## PayPal Subscription Products And Plans

In PayPal Sandbox:

1. Create one product for ProfitPilot.
2. Create three monthly subscription plans:
   - Starter: RM49/month
   - Pro: RM99/month
   - Business: RM199/month
3. Copy each PayPal plan ID.
4. Set the plan IDs in `.env`:

```env
PAYPAL_PLAN_STARTER_ID="P-..."
PAYPAL_PLAN_PRO_ID="P-..."
PAYPAL_PLAN_BUSINESS_ID="P-..."
```

The pricing page renders PayPal subscription buttons from these plan IDs. The backend verifies `plan_id` before activating the account.

## Test PayPal Checkout

1. Log in or sign up locally.
2. Visit `/pricing`.
3. Click a PayPal subscription button.
4. Approve checkout using a Sandbox buyer account.
5. ProfitPilot calls `POST /api/paypal/subscription/verify`.
6. The server fetches the PayPal subscription, checks status and plan ID, then activates the plan.

Frontend `onApprove` alone never marks a user as paid.

## Test Webhooks Locally

1. Start the app:

```bash
npm run dev
```

2. Start ngrok:

```bash
ngrok http 3000
```

3. In PayPal Developer Dashboard, create a webhook pointing to:

```text
https://your-ngrok-domain.ngrok-free.app/api/paypal/webhook
```

4. Subscribe to:
   - `BILLING.SUBSCRIPTION.ACTIVATED`
   - `BILLING.SUBSCRIPTION.CANCELLED`
   - `BILLING.SUBSCRIPTION.SUSPENDED`
   - `BILLING.SUBSCRIPTION.EXPIRED`
   - `PAYMENT.SALE.COMPLETED`
   - `PAYMENT.CAPTURE.COMPLETED`
   - `BILLING.SUBSCRIPTION.PAYMENT.FAILED`
5. Copy the webhook ID into `.env`:

```env
PAYPAL_WEBHOOK_ID="your-webhook-id"
```

Webhook events are signature-verified, stored in `WebhookEvent`, and processed idempotently by PayPal event ID.

## CSV Import

Use `/upload` to preview and import CSVs. A sample file is available at:

```text
public/samples/profitpilot-sample-orders.csv
```

Accepted aliases include order ID, date, SKU, product name, quantity, revenue, marketplace fees, transaction fees, shipping subsidy, ads, affiliate fees, refunds, and status. Missing optional numeric fields default to `0`. Required fields produce row-level validation errors.

Duplicate detection is enforced by user, marketplace, and order ID.

## Subscription Limits

- Free Demo: 20 imported orders/month
- Starter: 500 imported orders/month
- Pro: 3,000 imported orders/month
- Business: 100,000 imported orders/month

Limits are enforced server-side during CSV import.

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm run test
npm run db:generate
npm run db:push
npm run db:seed
```

## Deployment Notes

- Use PostgreSQL in production.
- Set `NEXTAUTH_SECRET` to a strong random value.
- Set `NEXTAUTH_URL` to the deployed app URL.
- Use PayPal live credentials only after Sandbox testing is complete.
- Configure the production PayPal webhook and set `PAYPAL_WEBHOOK_ID`.
- Ensure HTTPS is enabled so secure cookies and PayPal callbacks work correctly.

## Known Limitations

- CSV import is intentionally used instead of Shopee, Lazada, or TikTok Shop APIs.
- Upgrade and downgrade automation is represented by the pricing flow; subscription proration is not implemented.
- Team membership tables are not exposed in the UI yet, though the Business tier is designed for future team-ready expansion.
- PayPal cancellation is implemented for real subscription IDs, while seeded demo subscriptions are cancelled locally.
- This MVP provides operational profit analytics only and does not provide financial, tax, e-invoice, or legal advice.
