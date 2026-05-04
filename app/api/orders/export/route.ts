import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toCsv } from "@/lib/csv";
import { jsonError } from "@/lib/request";

export async function GET(request: Request) {
  try {
    const user = await requireApiUser();
    const url = new URL(request.url);
    const marketplace = url.searchParams.get("marketplace") || undefined;
    const sku = url.searchParams.get("sku") || undefined;
    const status = url.searchParams.get("status") || undefined;
    const search = url.searchParams.get("search") || undefined;

    const orders = await prisma.order.findMany({
      where: {
        userId: user.id,
        marketplace,
        sku,
        status,
        OR: search
          ? [
              { orderId: { contains: search } },
              { sku: { contains: search } },
              { productName: { contains: search } }
            ]
          : undefined
      },
      orderBy: { orderDate: "desc" }
    });

    const csv = toCsv(
      orders.map((order) => ({
        orderId: order.orderId,
        orderDate: order.orderDate,
        marketplace: order.marketplace,
        sku: order.sku,
        productName: order.productName,
        quantity: order.quantity,
        grossRevenue: order.grossRevenue,
        totalCosts: order.productCost + order.packagingCost,
        netProfit: order.netProfit,
        marginPercent: order.marginPercent,
        status: order.status
      }))
    );

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=profitpilot-orders.csv"
      }
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return jsonError("Authentication required.", 401);
    }

    return jsonError("Unable to export orders.", 400, error);
  }
}
