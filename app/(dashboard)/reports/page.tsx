import Link from "next/link";
import { AlertTriangle, Download, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getMonthlyReport } from "@/lib/analytics";
import { formatPercent, formatRM } from "@/lib/money";

type ReportsSearchParams = {
  month?: string;
};

function InsightList({
  title,
  items
}: {
  title: string;
  items: Array<{ sku: string; productName: string; netProfit: number; marginPercent: number; revenue: number }>;
}) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
      <h2 className="text-lg font-black text-ink">{title}</h2>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={`${title}-${item.sku}`} className="rounded-md border border-stone-100 bg-stone-50 p-3">
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-bold text-ink">{item.sku}</p>
              <p className={item.netProfit < 0 ? "font-bold text-coral" : "font-bold text-forest"}>
                {formatRM(item.netProfit)}
              </p>
            </div>
            <p className="mt-1 text-sm text-stone-600">{item.productName}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
              {formatRM(item.revenue)} revenue, {formatPercent(item.marginPercent)} margin
            </p>
          </div>
        ))}
        {!items.length ? <p className="text-sm text-stone-600">No products in this category.</p> : null}
      </div>
    </section>
  );
}

export default async function ReportsPage({ searchParams }: { searchParams: ReportsSearchParams }) {
  const user = await requireUser();
  const selectedMonth = searchParams.month ?? new Date().toISOString().slice(0, 7);
  const report = await getMonthlyReport(user.id, new Date(`${selectedMonth}-01T00:00:00.000Z`));
  const totalRevenue = report.products.reduce((total, product) => total + product.revenue, 0);
  const totalProfit = report.products.reduce((total, product) => total + product.netProfit, 0);
  const margin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-forest">Reports</p>
          <h1 className="text-3xl font-black text-ink">Monthly Profit Report</h1>
        </div>
        <Link href={`/api/reports/export?month=${report.month}`} className="inline-flex items-center gap-2 rounded-md bg-forest px-4 py-2 font-bold text-white hover:bg-ink">
          <Download size={18} aria-hidden="true" />
          Download CSV
        </Link>
      </div>

      <form className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <label className="block max-w-xs">
          <span className="text-sm font-bold text-ink">Report Month</span>
          <input type="month" name="month" defaultValue={report.month} className="focus-ring mt-2 w-full rounded-md border border-stone-200 bg-white px-3 py-2" />
        </label>
        <button className="focus-ring mt-4 rounded-md bg-ink px-4 py-2 font-bold text-white hover:bg-forest">
          Load Report
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Revenue", formatRM(totalRevenue)],
          ["Net Profit", formatRM(totalProfit)],
          ["Margin", formatPercent(margin)],
          ["Orders", report.orders.length.toLocaleString()]
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-stone-200 bg-white p-4 shadow-soft">
            <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{label}</p>
            <p className="mt-2 text-2xl font-black">{value}</p>
          </div>
        ))}
      </div>

      {report.negativeProfit.length || report.lowMargin.length ? (
        <div className="flex gap-3 rounded-lg border border-amber/30 bg-amber/10 p-4 text-sm text-ink">
          <AlertTriangle className="mt-0.5 shrink-0 text-amber" size={20} aria-hidden="true" />
          <p>
            {report.negativeProfit.length.toLocaleString()} products are negative profit and {report.lowMargin.length.toLocaleString()} are below 10% margin this month.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        <InsightList title="Products With Negative Profit" items={report.negativeProfit} />
        <InsightList title="Products Below 10% Margin" items={report.lowMargin} />
        <InsightList title="High Refund Rate Products" items={report.highRefundRate} />
        <InsightList title="Best Products By Net Profit" items={report.bestProducts} />
        <InsightList title="High Revenue, Low Profit" items={report.highRevenueLowProfit} />
        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2">
            <TrendingUp size={20} className="text-forest" aria-hidden="true" />
            <h2 className="text-lg font-black text-ink">Monthly SKU Table</h2>
          </div>
          <div className="table-scroll mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  {["SKU", "Revenue", "Profit", "Margin", "Orders"].map((header) => (
                    <th key={header} className="whitespace-nowrap px-3 py-2 font-bold">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {report.products.map((product) => (
                  <tr key={product.sku}>
                    <td className="whitespace-nowrap px-3 py-3 font-bold">{product.sku}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatRM(product.revenue)}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatRM(product.netProfit)}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatPercent(product.marginPercent)}</td>
                    <td className="whitespace-nowrap px-3 py-3">{product.orders}</td>
                  </tr>
                ))}
                {!report.products.length ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-10 text-center text-stone-600">
                      No orders in this month.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
