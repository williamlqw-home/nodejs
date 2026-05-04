import { ProductCostsClient } from "@/components/ProductCostsClient";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ProductsPage() {
  const user = await requireUser();
  const products = await prisma.productCost.findMany({
    where: { userId: user.id },
    orderBy: [{ active: "desc" }, { updatedAt: "desc" }]
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-forest">Product Costs</p>
        <h1 className="text-3xl font-black text-ink">SKU Cost Tracking</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
          Product and packaging costs are multiplied by quantity during import. Default shipping subsidy and ads allocation fill gaps when the CSV omits those fields.
        </p>
      </div>
      <ProductCostsClient initialProducts={products} />
    </div>
  );
}
