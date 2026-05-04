import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { signupSchema } from "@/lib/validation";
import { assertSameOrigin, checkRateLimit, jsonError } from "@/lib/request";
import { ensurePlans } from "@/lib/subscription";

function requestKey(request: Request) {
  return request.headers.get("x-forwarded-for") ?? "local";
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    if (!checkRateLimit(`signup:${requestKey(request)}`, 10, 60_000)) {
      return jsonError("Too many signup attempts. Please wait a minute.", 429);
    }

    const body = signupSchema.parse(await request.json());
    await ensurePlans();

    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      return jsonError("An account with this email already exists.", 409);
    }

    const user = await prisma.user.create({
      data: {
        email: body.email,
        name: body.name || null,
        passwordHash: await hashPassword(body.password),
        subscription: {
          create: {
            planCode: "FREE",
            status: "ACTIVE"
          }
        }
      }
    });

    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Cross-origin request blocked") {
      return jsonError(error.message, 403);
    }

    return jsonError("Unable to create account.", 400, error);
  }
}
