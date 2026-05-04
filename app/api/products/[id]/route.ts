import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, jsonError } from "@/lib/request";
import { productCostSchema } from "@/lib/validation";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await requireApiUser();
    const params = await context.params;
    const body = productCostSchema.parse(await request.json());
    const existing = await prisma.productCost.findFirst({
      where: { id: params.id, userId: user.id }
    });

    if (!existing) {
      return jsonError("Product cost not found.", 404);
    }

    const product = await prisma.productCost.update({
      where: { id: existing.id },
      data: body
    });

    return NextResponse.json({ product });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return jsonError("Authentication required.", 401);
    }
    if (error instanceof Error && error.message === "Cross-origin request blocked") {
      return jsonError(error.message, 403);
    }

    return jsonError("Unable to update product cost.", 400, error);
  }
}
