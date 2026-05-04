import { NextResponse } from "next/server";
import { MAX_CSV_FILE_SIZE } from "@/lib/csv";
import { requireApiUser } from "@/lib/auth";
import { importOrdersCsv } from "@/lib/import-orders";
import { assertSameOrigin, jsonError } from "@/lib/request";
import { marketplaceSchema } from "@/lib/validation";
import type { CsvColumnMap } from "@/lib/types";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireApiUser();
    const formData = await request.formData();
    const file = formData.get("file");
    const marketplace = marketplaceSchema.parse(formData.get("marketplace"));
    const columnMapRaw = formData.get("columnMap");
    const columnMap = columnMapRaw ? (JSON.parse(String(columnMapRaw)) as CsvColumnMap) : undefined;

    if (!(file instanceof File)) {
      return jsonError("CSV file is required.");
    }
    if (file.size > MAX_CSV_FILE_SIZE) {
      return jsonError("CSV file is too large. Maximum size is 2MB.", 413);
    }

    const summary = await importOrdersCsv({
      userId: user.id,
      marketplace,
      fileName: file.name || "orders.csv",
      csvText: await file.text(),
      columnMap
    });

    return NextResponse.json(summary);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return jsonError("Authentication required.", 401);
    }
    if (error instanceof Error && error.message === "Cross-origin request blocked") {
      return jsonError(error.message, 403);
    }

    return jsonError("Unable to import CSV.", 400, error);
  }
}
