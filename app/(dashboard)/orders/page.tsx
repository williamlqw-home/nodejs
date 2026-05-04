import Link from "next/link";
import { Search } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPercent, formatRM } from "@/lib/money";
import { MARKETPLACES, ORDER_STATUSES } from "@/lib/types";

type OrdersSearchParams = {
  marketplace?: string;
  sku?: string;
  status?: string;
  search?: string;
  from?: string;
  to?: string;
};

function queryString(params: OrdersSearchParams) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });
  return searchParams.toString();
}

export default async function OrdersPage({ searchParams }: { searchParams: OrdersSearchParams }) {
  const user = await requireUser();
  const from = searchParams.from ? new Date(`${searchParams.from}T00:00:00.000Z`) : undefined;
  const to = searchParams.to ? new Date(`${searchParams.to}T23:59:59.999Z`) : undefined;
  const orders = await prisma.order.findMany({
    where: {
      userId: user.id,
      marketplace: searchParams.marketplace || undefined,
      sku: searchParams.sku || undefined,
      status: searchParams.status || undefined,
      orderDate: from || to ? { gte: from, lte: to } : undefined,
      OR: searchParams.search
        ? [
            { orderId: { contains: searchParams.search } },
            { sku: { contains: searchParams.search } },
            { productName: { contains: searchParams.search } }
          ]
        : undefined
    },
    orderBy: { orderDate: "desc" },
    take: 300
  });
  const totals = orders.reduce(
    (acc, order) => {
      acc.revenue += order.grossRevenue;
      acc.profit += order.netProfit;
      acc.refunds += order.refundAmount;
      return acc;
    },
    { revenue: 0, profit: 0, refunds: 0 }
  );
  const exportHref = `/api/orders/export?${queryString(searchParams)}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-forest">Orders</p>
          <h1 className="text-3xl font-black text-ink">Order Profit Ledger</h1>
        </div>
        <Link href={exportHref} className="rounded-md bg-forest px-4 py-2 font-bold text-white hover:bg-ink">
          Export CSV
        </Link>
      </div>

      <form className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wide text-stone-500">Search</span>
            <div className="relative mt-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" />
              <input name="search" defaultValue={searchParams.search} className="focus-ring w-full rounded-md border border-stone-200 bg-white px-9 py-2" placeholder="Order, SKU, product" />
            </div>
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wide text-stone-500">Marketplace</span>
            <select name="marketplace" defaultValue={searchParams.marketplace ?? ""} className="focus-ring mt-1 w-full rounded-md border border-stone-200 bg-white px-3 py-2">
              <option value="">All</option>
              {MARKETPLACES.map((marketplace) => <option key={marketplace} value={marketplace}>{marketplace}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wide text-stone-500">Status</span>
            <select name="status" defaultValue={searchParams.status ?? ""} className="focus-ring mt-1 w-full rounded-md border border-stone-200 bg-white px-3 py-2">
              <option value="">All</option>
              {ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wide text-stone-500">SKU</span>
            <input name="sku" defaultValue={searchParams.sku} className="focus-ring mt-1 w-full rounded-md border border-stone-200 bg-white px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wide text-stone-500">From</span>
            <input type="date" name="from" defaultValue={searchParams.from} className="focus-ring mt-1 w-full rounded-md border border-stone-200 bg-white px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wide text-stone-500">To</span>
            <input type="date" name="to" defaultValue={searchParams.to} className="focus-ring mt-1 w-full rounded-md border border-stone-200 bg-white px-3 py-2" />
          </label>
        </div>
        <button className="focus-ring mt-4 rounded-md bg-ink px-4 py-2 font-bold text-white hover:bg-forest">
          Apply Filters
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-500">Filtered Revenue</p>
          <p className="mt-2 text-2xl font-black">{formatRM(totals.revenue)}</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-500">Filtered Profit</p>
          <p className="mt-2 text-2xl font-black">{formatRM(totals.profit)}</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-500">Refunds</p>
          <p className="mt-2 text-2xl font-black">{formatRM(totals.refunds)}</p>
        </div>
      </div>

      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <div className="table-scroll overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                {["Date", "Order", "Marketplace", "SKU", "Product", "Revenue", "Fees", "Costs", "Profit", "Margin", "Status"].map((header) => (
                  <th key={header} className="whitespace-nowrap px-3 py-2 font-bold">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.map((order) => {
                const fees =
                  order.sellerDiscount +
                  order.platformFee +
                  order.transactionFee +
                  order.shippingSubsidy +
                  order.adsCost +
                  order.affiliateFee +
                  order.refundAmount;
                const costs = order.productCost + order.packagingCost;
                return (
                  <tr key={order.id}>
                    <td className="whitespace-nowrap px-3 py-3">{order.orderDate.toISOString().slice(0, 10)}</td>
                    <td className="whitespace-nowrap px-3 py-3 font-bold">{order.orderId}</td>
                    <td className="whitespace-nowrap px-3 py-3">{order.marketplace}</td>
                    <td className="whitespace-nowrap px-3 py-3">{order.sku}</td>
                    <td className="min-w-56 px-3 py-3 text-stone-700">{order.productName}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatRM(order.grossRevenue)}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatRM(fees)}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatRM(costs)}</td>
                    <td className={order.netProfit < 0 ? "whitespace-nowrap px-3 py-3 font-bold text-coral" : "whitespace-nowrap px-3 py-3 font-bold text-forest"}>{formatRM(order.netProfit)}</td>
                    <td className="whitespace-nowrap px-3 py-3">{formatPercent(order.marginPercent)}</td>
                    <td className="whitespace-nowrap px-3 py-3">{order.status}</td>
                  </tr>
                );
              })}
              {!orders.length ? (
                <tr>
                  <td colSpan={11} className="px-3 py-10 text-center text-stone-600">
                    No orders match these filters.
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
