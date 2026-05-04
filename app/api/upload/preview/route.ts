import { NextResponse } from "next/server";
import { MAX_CSV_FILE_SIZE } from "@/lib/csv";
import { requireApiUser } from "@/lib/auth";
import { previewOrdersCsv } from "@/lib/import-orders";
import { assertSameOrigin, jsonError } from "@/lib/request";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireApiUser();

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return jsonError("CSV file is required.");
    }
    if (file.size > MAX_CSV_FILE_SIZE) {
      return jsonError("CSV file is too large. Maximum size is 2MB.", 413);
    }

    const parsed = previewOrdersCsv(await file.text());

    return NextResponse.json({
      headers: parsed.headers,
      suggestedMapping: parsed.suggestedMapping,
      previewRows: parsed.previewRows,
      validRows: parsed.rows.length,
      errors: parsed.errors.slice(0, 50)
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return jsonError("Authentication required.", 401);
    }
    if (error instanceof Error && error.message === "Cross-origin request blocked") {
      return jsonError(error.message, 403);
    }

    return jsonError("Unable to preview CSV.", 400, error);
  }
}
