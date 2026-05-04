import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { getMonthlyReport } from "@/lib/analytics";
import { jsonError } from "@/lib/request";

export async function GET(request: Request) {
  try {
    const user = await requireApiUser();
    const monthParam = new URL(request.url).searchParams.get("month");
    const month = monthParam ? new Date(`${monthParam}-01T00:00:00.000Z`) : new Date();
    const report = await getMonthlyReport(user.id, month);
    const csv = toCsv(
      report.products.map((product) => ({
        month: report.month,
        sku: product.sku,
        productName: product.productName,
        revenue: product.revenue,
        netProfit: product.netProfit,
        marginPercent: product.marginPercent,
        quantity: product.quantity,
        orders: product.orders,
        refundAmount: product.refundAmount
      }))
    );

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename=profitpilot-report-${report.month}.csv`
      }
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return jsonError("Authentication required.", 401);
    }

    return jsonError("Unable to export report.", 400, error);
  }
}
