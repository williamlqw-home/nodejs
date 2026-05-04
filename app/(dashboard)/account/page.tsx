import Link from "next/link";
import { CancelSubscriptionButton } from "@/components/CancelSubscriptionButton";
import { requireUser } from "@/lib/auth";
import { formatRM } from "@/lib/money";
import { getPlan } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

export default async function AccountPage() {
  const user = await requireUser();
  const subscription = await prisma.subscription.findUnique({
    where: { userId: user.id },
    include: {
      billingEvents: {
        orderBy: { createdAt: "desc" },
        take: 30
      }
    }
  });
  const plan = getPlan(subscription?.planCode);
  const canCancel = Boolean(subscription?.paypalSubscriptionId && subscription.status !== "CANCELLED");

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-forest">Account</p>
        <h1 className="text-3xl font-black text-ink">Billing & Subscription</h1>
      </div>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-500">Current Plan</p>
          <h2 className="mt-2 text-3xl font-black">{plan.name}</h2>
          <p className="mt-1 text-sm text-stone-600">{formatRM(plan.priceMonthly)} per month</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-500">Subscription Status</p>
          <h2 className="mt-2 text-3xl font-black">{subscription?.status ?? "FREE"}</h2>
          <p className="mt-1 text-sm text-stone-600">{subscription?.payerEmail ?? user.email}</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-500">PayPal Subscription ID</p>
          <h2 className="mt-2 break-all text-xl font-black">{subscription?.paypalSubscriptionId ?? "Not connected"}</h2>
        </div>
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <h2 className="text-lg font-black text-ink">Plan Management</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/pricing" className="rounded-md bg-forest px-4 py-2 font-bold text-white hover:bg-ink">
            Change Plan
          </Link>
          <button disabled className="cursor-not-allowed rounded-md border border-stone-300 bg-stone-100 px-4 py-2 font-bold text-stone-500">
            Upgrade/Downgrade Automation
          </button>
          <CancelSubscriptionButton disabled={!canCancel} />
        </div>
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <h2 className="text-lg font-black text-ink">Billing Event History</h2>
        <div className="table-scroll mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                {["Date", "Event", "Status", "PayPal Event"].map((header) => (
                  <th key={header} className="whitespace-nowrap px-3 py-2 font-bold">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {subscription?.billingEvents.map((event) => (
                <tr key={event.id}>
                  <td className="whitespace-nowrap px-3 py-3">{event.createdAt.toISOString().slice(0, 19).replace("T", " ")}</td>
                  <td className="whitespace-nowrap px-3 py-3 font-bold">{event.eventType}</td>
                  <td className="whitespace-nowrap px-3 py-3">{event.status ?? "-"}</td>
                  <td className="whitespace-nowrap px-3 py-3">{event.paypalEventId ?? "-"}</td>
                </tr>
              ))}
              {!subscription?.billingEvents.length ? (
                <tr>
                  <td colSpan={4} className="px-3 py-10 text-center text-stone-600">
                    No billing events yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
