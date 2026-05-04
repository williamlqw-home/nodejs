import Link from "next/link";
import { AlertTriangle, Boxes, FileUp, ReceiptText, TrendingUp, WalletCards } from "lucide-react";
import { DashboardCharts } from "@/components/DashboardCharts";
import { EmptyState } from "@/components/EmptyState";
import { MetricCard } from "@/components/MetricCard";
import { requireUser } from "@/lib/auth";
import { getDashboardAnalytics } from "@/lib/analytics";
import { formatPercent, formatRM } from "@/lib/money";

export default async function DashboardPage() {
  const user = await requireUser();
  const analytics = await getDashboardAnalytics(user.id);

  if (!analytics.totalOrders) {
    return (
      <EmptyState
        icon={FileUp}
        title="No orders imported yet"
        body="Upload a marketplace CSV or seed the demo data to turn ProfitPilot into a live profit dashboard."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/upload" className="rounded-md bg-forest px-4 py-2 font-bold text-white hover:bg-ink">
              Upload CSV
            </Link>
            <a href="/samples/profitpilot-sample-orders.csv" className="rounded-md border border-stone-300 bg-white px-4 py-2 font-bold hover:border-forest">
              Download Sample CSV
            </a>
          </div>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-forest">Dashboard</p>
          <h1 className="text-3xl font-black text-ink">Profit Overview</h1>
        </div>
        <Link href="/upload" className="rounded-md bg-forest px-4 py-2 font-bold text-white hover:bg-ink">
          Import Orders
        </Link>
      </div>

      {analytics.costMissingCount ? (
        <div className="flex gap-3 rounded-lg border border-amber/30 bg-amber/10 p-4 text-sm text-ink">
          <AlertTriangle className="mt-0.5 shrink-0 text-amber" size={20} aria-hidden="true" />
          <div>
            <p className="font-black">Profit is incomplete for {analytics.costMissingCount.toLocaleString()} orders.</p>
            <p className="mt-1 text-stone-700">Add missing SKU costs so product and packaging cost can be included.</p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard icon={WalletCards} label="Total Revenue" value={formatRM(analytics.totalRevenue)} />
        <MetricCard icon={TrendingUp} label="Net Profit" value={formatRM(analytics.netProfit)} />
        <MetricCard icon={TrendingUp} label="Gross Margin" value={formatPercent(analytics.marginPercent)} />
        <MetricCard icon={ReceiptText} label="Total Orders" value={analytics.totalOrders.toLocaleString()} />
        <MetricCard icon={WalletCards} label="Refund Amount" value={formatRM(analytics.refundAmount)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
          <h2 className="text-lg font-black text-ink">Best Product By Profit</h2>
          <p className="mt-3 text-2xl font-black text-forest">{analytics.bestProduct?.sku}</p>
          <p className="text-sm text-stone-600">{analytics.bestProduct?.productName}</p>
          <p className="mt-3 font-bold">{formatRM(analytics.bestProduct?.netProfit ?? 0)} net profit</p>
        </section>
        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
          <h2 className="text-lg font-black text-ink">Worst Product By Profit</h2>
          <p className="mt-3 text-2xl font-black text-coral">{analytics.worstProduct?.sku}</p>
          <p className="text-sm text-stone-600">{analytics.worstProduct?.productName}</p>
          <p className="mt-3 font-bold">{formatRM(analytics.worstProduct?.netProfit ?? 0)} net profit</p>
        </section>
      </div>

      <DashboardCharts profitByMarketplace={analytics.profitByMarketplace} trend={analytics.trend} />

      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <Boxes size={20} className="text-forest" aria-hidden="true" />
          <h2 className="text-lg font-black text-ink">Top SKUs</h2>
        </div>
        <div className="table-scroll mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                {["SKU", "Product", "Revenue", "Profit", "Margin", "Qty"].map((header) => (
                  <th key={header} className="whitespace-nowrap px-3 py-2 font-bold">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {analytics.topSkus.map((product) => (
                <tr key={product.sku}>
                  <td className="whitespace-nowrap px-3 py-3 font-bold">{product.sku}</td>
                  <td className="min-w-52 px-3 py-3 text-stone-700">{product.productName}</td>
                  <td className="whitespace-nowrap px-3 py-3">{formatRM(product.revenue)}</td>
                  <td className="whitespace-nowrap px-3 py-3 font-bold text-forest">{formatRM(product.netProfit)}</td>
                  <td className="whitespace-nowrap px-3 py-3">{formatPercent(product.marginPercent)}</td>
                  <td className="whitespace-nowrap px-3 py-3">{product.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
