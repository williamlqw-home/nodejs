"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { formatRM } from "@/lib/money";

type MarketplacePoint = {
  marketplace: string;
  profit: number;
  revenue: number;
};

type TrendPoint = {
  date: string;
  profit: number;
  revenue: number;
};

export function DashboardCharts({
  profitByMarketplace,
  trend
}: {
  profitByMarketplace: MarketplacePoint[];
  trend: TrendPoint[];
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <div className="mb-4">
          <h2 className="text-lg font-black text-ink">Profit By Marketplace</h2>
          <p className="text-sm text-stone-600">Net profit and revenue by channel.</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={profitByMarketplace}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="marketplace" tickLine={false} axisLine={false} />
              <YAxis tickFormatter={(value) => `RM${Number(value) / 1000}k`} width={56} />
              <Tooltip formatter={(value) => formatRM(Number(value))} />
              <Bar dataKey="profit" fill="#175f48" radius={[6, 6, 0, 0]} />
              <Bar dataKey="revenue" fill="#b9e769" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <div className="mb-4">
          <h2 className="text-lg font-black text-ink">Profit Trend</h2>
          <p className="text-sm text-stone-600">Daily revenue and net profit.</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis tickFormatter={(value) => `RM${Number(value) / 1000}k`} width={56} />
              <Tooltip formatter={(value) => formatRM(Number(value))} />
              <Line type="monotone" dataKey="revenue" stroke="#9f7aea" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="profit" stroke="#175f48" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
