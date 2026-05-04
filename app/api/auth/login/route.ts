import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { loginSchema } from "@/lib/validation";
import { assertSameOrigin, checkRateLimit, jsonError } from "@/lib/request";

function requestKey(request: Request) {
  return request.headers.get("x-forwarded-for") ?? "local";
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    if (!checkRateLimit(`login:${requestKey(request)}`, 20, 60_000)) {
      return jsonError("Too many login attempts. Please wait a minute.", 429);
    }

    const body = loginSchema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      return jsonError("Invalid email or password.", 401);
    }

    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Cross-origin request blocked") {
      return jsonError(error.message, 403);
    }

    return jsonError("Unable to log in.", 400, error);
  }
}
