import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError } from "@/lib/request";

export async function GET() {
  try {
    const user = await requireApiUser();
    const subscription = await prisma.subscription.findUnique({
      where: { userId: user.id },
      include: {
        plan: true,
        billingEvents: {
          orderBy: { createdAt: "desc" },
          take: 20
        }
      }
    });

    return NextResponse.json({ subscription });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return jsonError("Authentication required.", 401);
    }

    return jsonError("Unable to load billing status.", 400, error);
  }
}
