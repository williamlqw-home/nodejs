import { CsvUploadClient } from "@/components/CsvUploadClient";

export default function UploadPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-forest">CSV Import</p>
        <h1 className="text-3xl font-black text-ink">Upload Orders</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
          Import Shopee, Lazada, TikTok Shop, or manual CSV exports. Required rows are validated before import and duplicates are skipped by marketplace and order ID.
        </p>
      </div>
      <CsvUploadClient />
    </div>
  );
}
