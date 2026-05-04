import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PricingClient } from "@/components/PricingClient";
import { getCurrentUser } from "@/lib/auth";
import { formatRM } from "@/lib/money";
import { getPayPalPlanId, PLAN_DEFINITIONS } from "@/lib/plans";

export default async function PricingPage() {
  const user = await getCurrentUser();
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? "";
  const paidPlanCodes = ["STARTER", "PRO", "BUSINESS"] as const;
  const paidPlans = paidPlanCodes.map((code) => ({
    plan: PLAN_DEFINITIONS[code],
    code,
    paypalPlanId: getPayPalPlanId(code)
  }));

  return (
    <main className="min-h-screen bg-[#f4f7f6] text-ink">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link href="/" className="text-xl font-black tracking-tight">
          ProfitPilot
        </Link>
        <nav className="flex items-center gap-2 text-sm font-bold">
          <Link href="/" className="rounded-md px-3 py-2 text-stone-700 hover:bg-white">
            Home
          </Link>
          <Link href={user ? "/dashboard" : "/login"} className="rounded-md bg-forest px-4 py-2 text-white hover:bg-ink">
            {user ? "Dashboard" : "Login"}
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-wide text-forest">PayPal Sandbox subscriptions</p>
          <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">Choose the profit plan that matches your order volume.</h1>
          <p className="mt-4 text-lg leading-8 text-stone-700">
            PayPal approval starts in the browser, then ProfitPilot verifies the subscription server-side before activating paid limits.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {paidPlans.map(({ plan, code, paypalPlanId }) => (
            <article key={code} className="flex rounded-lg border border-stone-200 bg-white p-6 shadow-soft">
              <div className="flex w-full flex-col">
                <div>
                  <h2 className="text-2xl font-black">{plan.name}</h2>
                  <p className="mt-3 text-4xl font-black">
                    {formatRM(plan.priceMonthly)}
                    <span className="text-sm font-bold text-stone-500">/month</span>
                  </p>
                  <p className="mt-2 text-sm text-stone-600">
                    {plan.monthlyOrderLimit.toLocaleString()} orders per month
                  </p>
                </div>
                <ul className="mt-6 flex-1 space-y-3 text-sm text-stone-700">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-7">
                  {user ? (
                    <PricingClient planCode={code} planId={paypalPlanId} clientId={clientId} />
                  ) : (
                    <Link
                      href="/signup"
                      className="focus-ring inline-flex w-full justify-center rounded-md bg-forest px-4 py-2.5 font-bold text-white hover:bg-ink"
                    >
                      Sign up to subscribe
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <section className="mt-8 rounded-lg border border-stone-200 bg-white p-5 text-sm leading-6 text-stone-700">
          <h2 className="text-lg font-black text-ink">Sandbox setup note</h2>
          <p className="mt-2">
            Plan IDs are read from `PAYPAL_PLAN_STARTER_ID`, `PAYPAL_PLAN_PRO_ID`, and `PAYPAL_PLAN_BUSINESS_ID`.
            The frontend receives only the client ID and non-secret plan IDs needed by PayPal buttons.
          </p>
        </section>
      </section>
    </main>
  );
}
