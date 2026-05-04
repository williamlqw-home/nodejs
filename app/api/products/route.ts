import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, jsonError } from "@/lib/request";
import { productCostSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireApiUser();
    const products = await prisma.productCost.findMany({
      where: { userId: user.id },
      orderBy: [{ active: "desc" }, { updatedAt: "desc" }]
    });

    return NextResponse.json({ products });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return jsonError("Authentication required.", 401);
    }

    return jsonError("Unable to load products.", 400, error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireApiUser();
    const body = productCostSchema.parse(await request.json());
    const product = await prisma.productCost.upsert({
      where: {
        userId_marketplace_sku: {
          userId: user.id,
          marketplace: body.marketplace,
          sku: body.sku
        }
      },
      update: body,
      create: {
        userId: user.id,
        ...body
      }
    });

    return NextResponse.json({ product });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return jsonError("Authentication required.", 401);
    }
    if (error instanceof Error && error.message === "Cross-origin request blocked") {
      return jsonError(error.message, 403);
    }

    return jsonError("Unable to save product cost.", 400, error);
  }
}
