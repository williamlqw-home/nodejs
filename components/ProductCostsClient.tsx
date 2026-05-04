"use client";

import { FormEvent, useState } from "react";
import { Pencil, Plus, Save } from "lucide-react";
import { formatRM } from "@/lib/money";
import type { Marketplace } from "@/lib/types";

export type ProductCostRow = {
  id: string;
  marketplace: string;
  sku: string;
  productName: string;
  productCost: number;
  packagingCost: number;
  defaultShippingSubsidy: number;
  defaultAdsCost: number;
  active: boolean;
};

type FormState = {
  marketplace: Marketplace;
  sku: string;
  productName: string;
  productCost: string;
  packagingCost: string;
  defaultShippingSubsidy: string;
  defaultAdsCost: string;
  active: boolean;
};

const emptyForm: FormState = {
  marketplace: "SHOPEE",
  sku: "",
  productName: "",
  productCost: "0",
  packagingCost: "0",
  defaultShippingSubsidy: "0",
  defaultAdsCost: "0",
  active: true
};

const marketplaces: Marketplace[] = ["SHOPEE", "LAZADA", "TIKTOK", "MANUAL"];

export function ProductCostsClient({ initialProducts }: { initialProducts: ProductCostRow[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function editProduct(product: ProductCostRow) {
    setEditingId(product.id);
    setForm({
      marketplace: product.marketplace as Marketplace,
      sku: product.sku,
      productName: product.productName,
      productCost: String(product.productCost),
      packagingCost: String(product.packagingCost),
      defaultShippingSubsidy: String(product.defaultShippingSubsidy),
      defaultAdsCost: String(product.defaultAdsCost),
      active: product.active
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      ...form,
      productCost: Number(form.productCost),
      packagingCost: Number(form.packagingCost),
      defaultShippingSubsidy: Number(form.defaultShippingSubsidy),
      defaultAdsCost: Number(form.defaultAdsCost)
    };
    const response = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to save product cost.");
      return;
    }

    setProducts((current) => {
      if (editingId) {
        return current.map((item) => (item.id === editingId ? data.product : item));
      }

      return [data.product, ...current];
    });
    setEditingId(null);
    setForm(emptyForm);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2">
          {editingId ? <Pencil size={19} className="text-forest" aria-hidden="true" /> : <Plus size={19} className="text-forest" aria-hidden="true" />}
          <h2 className="text-lg font-black text-ink">{editingId ? "Edit SKU Cost" : "Add SKU Cost"}</h2>
        </div>
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="text-sm font-bold text-ink">Marketplace</span>
            <select
              value={form.marketplace}
              onChange={(event) => setForm({ ...form, marketplace: event.target.value as Marketplace })}
              className="focus-ring mt-2 w-full rounded-md border border-stone-200 bg-white px-3 py-2"
            >
              {marketplaces.map((marketplace) => (
                <option key={marketplace} value={marketplace}>
                  {marketplace}
                </option>
              ))}
            </select>
          </label>
          {[
            ["sku", "Marketplace SKU"],
            ["productName", "Product Name"],
            ["productCost", "Product Cost"],
            ["packagingCost", "Packaging Cost"],
            ["defaultShippingSubsidy", "Default Shipping Subsidy"],
            ["defaultAdsCost", "Default Ads Cost Allocation"]
          ].map(([name, label]) => (
            <label key={name} className="block">
              <span className="text-sm font-bold text-ink">{label}</span>
              <input
                name={name}
                type={name.includes("Cost") || name.includes("Subsidy") ? "number" : "text"}
                step="0.01"
                min={name.includes("Cost") || name.includes("Subsidy") ? "0" : undefined}
                value={form[name as keyof FormState] as string}
                onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                className="focus-ring mt-2 w-full rounded-md border border-stone-200 bg-white px-3 py-2"
                required={name === "sku" || name === "productName"}
              />
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm font-bold text-ink">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => setForm({ ...form, active: event.target.checked })}
              className="h-4 w-4 rounded border-stone-300"
            />
            Active
          </label>
          {error ? (
            <div className="rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">
              {error}
            </div>
          ) : null}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="focus-ring inline-flex items-center gap-2 rounded-md bg-forest px-4 py-2.5 font-bold text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Save size={18} aria-hidden="true" />
              {editingId ? "Save Changes" : "Add Cost"}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                className="focus-ring rounded-md border border-stone-300 bg-white px-4 py-2.5 font-bold hover:border-forest"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-ink">SKU Cost Table</h2>
            <p className="text-sm text-stone-600">{products.length.toLocaleString()} SKUs configured.</p>
          </div>
        </div>
        <div className="table-scroll mt-5 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                {["SKU", "Product", "Marketplace", "Product Cost", "Packaging", "Shipping", "Ads", "Status", ""].map((header) => (
                  <th key={header} className="whitespace-nowrap px-3 py-2 font-bold">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="whitespace-nowrap px-3 py-3 font-bold text-ink">{product.sku}</td>
                  <td className="min-w-56 px-3 py-3 text-stone-700">{product.productName}</td>
                  <td className="whitespace-nowrap px-3 py-3">{product.marketplace}</td>
                  <td className="whitespace-nowrap px-3 py-3">{formatRM(product.productCost)}</td>
                  <td className="whitespace-nowrap px-3 py-3">{formatRM(product.packagingCost)}</td>
                  <td className="whitespace-nowrap px-3 py-3">{formatRM(product.defaultShippingSubsidy)}</td>
                  <td className="whitespace-nowrap px-3 py-3">{formatRM(product.defaultAdsCost)}</td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span className={product.active ? "text-forest" : "text-stone-500"}>
                      {product.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => editProduct(product)}
                      className="focus-ring rounded-md border border-stone-300 bg-white px-3 py-1.5 font-bold hover:border-forest"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
              {!products.length ? (
                <tr>
                  <td colSpan={9} className="px-3 py-10 text-center text-stone-600">
                    Add SKU costs to complete profit calculations.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
