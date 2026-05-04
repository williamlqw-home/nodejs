"use client";

import { ChangeEvent, useMemo, useState } from "react";
import { AlertTriangle, FileUp, Save } from "lucide-react";
import { CSV_FIELDS, MAX_CSV_FILE_SIZE, type CsvValidationError } from "@/lib/csv";
import type { CsvColumnMap, Marketplace } from "@/lib/types";

type PreviewResponse = {
  headers: string[];
  suggestedMapping: CsvColumnMap;
  previewRows: Record<string, string>[];
  validRows: number;
  errors: CsvValidationError[];
};

type ImportSummary = {
  rowsImported: number;
  rowsSkipped: number;
  validationErrors: CsvValidationError[];
  duplicateOrderIds: string[];
  costMissingCount: number;
  limitError?: string;
};

const marketplaces: Array<{ value: Marketplace; label: string }> = [
  { value: "SHOPEE", label: "Shopee" },
  { value: "LAZADA", label: "Lazada" },
  { value: "TIKTOK", label: "TikTok Shop" },
  { value: "MANUAL", label: "Manual CSV" }
];

const fieldLabels: Record<(typeof CSV_FIELDS)[number], string> = {
  orderId: "Order ID",
  date: "Order Date",
  sku: "SKU",
  productName: "Product Name",
  quantity: "Quantity",
  grossRevenue: "Gross Revenue",
  sellerDiscount: "Seller Discount",
  platformFee: "Platform Fee",
  transactionFee: "Transaction Fee",
  shippingFee: "Shipping Fee",
  shippingSubsidy: "Shipping Subsidy",
  adsCost: "Ads Cost",
  affiliateFee: "Affiliate Fee",
  refundAmount: "Refund Amount",
  status: "Status"
};

export function CsvUploadClient() {
  const [marketplace, setMarketplace] = useState<Marketplace>("SHOPEE");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [columnMap, setColumnMap] = useState<CsvColumnMap>({});
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const hasRequiredMapping = useMemo(
    () =>
      Boolean(
        columnMap.orderId &&
          columnMap.date &&
          columnMap.quantity &&
          columnMap.grossRevenue &&
          (columnMap.sku || columnMap.productName)
      ),
    [columnMap]
  );

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setSummary(null);
    setPreview(null);
    setError("");

    if (selected && selected.size > MAX_CSV_FILE_SIZE) {
      setFile(null);
      setError("CSV file is too large. Maximum size is 2MB.");
      return;
    }

    setFile(selected);
  }

  async function previewCsv() {
    if (!file) {
      setError("Choose a CSV file first.");
      return;
    }

    setLoading(true);
    setError("");
    setSummary(null);

    const form = new FormData();
    form.set("marketplace", marketplace);
    form.set("file", file);

    const response = await fetch("/api/upload/preview", {
      method: "POST",
      body: form
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to preview CSV.");
      return;
    }

    setPreview(data);
    setColumnMap(data.suggestedMapping ?? {});
  }

  async function importCsv() {
    if (!file || !preview) {
      setError("Preview the CSV before importing.");
      return;
    }
    if (!hasRequiredMapping) {
      setError("Map the required columns before importing.");
      return;
    }

    setLoading(true);
    setError("");

    const form = new FormData();
    form.set("marketplace", marketplace);
    form.set("file", file);
    form.set("columnMap", JSON.stringify(columnMap));

    const response = await fetch("/api/upload/import", {
      method: "POST",
      body: form
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to import CSV.");
      return;
    }

    setSummary(data);
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <div className="grid gap-4 lg:grid-cols-[220px_1fr_auto] lg:items-end">
          <label className="block">
            <span className="text-sm font-bold text-ink">Marketplace</span>
            <select
              value={marketplace}
              onChange={(event) => setMarketplace(event.target.value as Marketplace)}
              className="focus-ring mt-2 w-full rounded-md border border-stone-200 bg-white px-3 py-2"
            >
              {marketplaces.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-bold text-ink">Order CSV</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={onFileChange}
              className="focus-ring mt-2 w-full rounded-md border border-stone-200 bg-white px-3 py-2"
            />
          </label>
          <button
            type="button"
            onClick={previewCsv}
            disabled={loading}
            className="focus-ring inline-flex items-center justify-center gap-2 rounded-md bg-forest px-4 py-2.5 font-bold text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-70"
          >
            <FileUp size={18} aria-hidden="true" />
            Preview
          </button>
        </div>
        {error ? (
          <div className="mt-4 rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">
            {error}
          </div>
        ) : null}
      </section>

      {preview ? (
        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-ink">Column Mapping</h2>
              <p className="text-sm text-stone-600">
                {preview.validRows.toLocaleString()} valid rows detected, {preview.errors.length.toLocaleString()} validation issues.
              </p>
            </div>
            <button
              type="button"
              onClick={importCsv}
              disabled={loading || !hasRequiredMapping}
              className="focus-ring inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2.5 font-bold text-white hover:bg-forest disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Save size={18} aria-hidden="true" />
              Import Orders
            </button>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {CSV_FIELDS.map((field) => (
              <label key={field} className="block">
                <span className="text-xs font-bold uppercase tracking-wide text-stone-500">
                  {fieldLabels[field]}
                </span>
                <select
                  value={columnMap[field] ?? ""}
                  onChange={(event) =>
                    setColumnMap((current) => ({
                      ...current,
                      [field]: event.target.value || undefined
                    }))
                  }
                  className="focus-ring mt-1 w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Not mapped</option>
                  {preview.headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          {preview.errors.length ? (
            <div className="mt-5 rounded-md border border-amber/30 bg-amber/10 p-3">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                <AlertTriangle size={17} aria-hidden="true" />
                Validation sample
              </div>
              <ul className="mt-2 space-y-1 text-sm text-stone-700">
                {preview.errors.slice(0, 6).map((item, index) => (
                  <li key={`${item.row}-${item.field ?? "row"}-${index}`}>
                    Row {item.row}: {item.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {preview?.previewRows.length ? (
        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
          <h2 className="text-lg font-black text-ink">Preview Rows</h2>
          <div className="table-scroll mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  {preview.headers.map((header) => (
                    <th key={header} className="whitespace-nowrap px-3 py-2 font-bold">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {preview.previewRows.map((row, index) => (
                  <tr key={index}>
                    {preview.headers.map((header) => (
                      <td key={header} className="whitespace-nowrap px-3 py-2 text-stone-700">
                        {row[header]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {summary ? (
        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
          <h2 className="text-lg font-black text-ink">Import Summary</h2>
          {summary.limitError ? (
            <div className="mt-3 rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">
              {summary.limitError}
            </div>
          ) : null}
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {[
              ["Rows imported", summary.rowsImported],
              ["Rows skipped", summary.rowsSkipped],
              ["Duplicates", summary.duplicateOrderIds.length],
              ["Missing costs", summary.costMissingCount]
            ].map(([label, value]) => (
              <div key={label} className="rounded-md border border-stone-200 bg-stone-50 p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{label}</p>
                <p className="mt-1 text-2xl font-black text-ink">{value}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
