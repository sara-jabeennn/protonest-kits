import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ButtonLink, Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { getProductsBuildableQuantities } from "@/services/inventory.service";
import { formatPKR } from "@/lib/utils";
import { toggleProductActiveAction } from "@/features/admin/product-actions";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
  const buildableMap = await getProductsBuildableQuantities(products.map((p) => p.id));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Products</h1>
        <ButtonLink href="/admin/products/new" size="sm">
          <Plus className="h-4 w-4" />
          New product
        </ButtonLink>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm admin-table">
            <thead className="border-b border-border bg-background text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Buildable</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{product.name}</p>
                    <p className="text-xs text-muted">{product.sku}</p>
                  </td>
                  <td className="px-5 py-3 text-muted">{product.category.name}</td>
                  <td className="px-5 py-3 text-foreground">{formatPKR(product.price.toNumber())}</td>
                  <td className="px-5 py-3 text-foreground">
                    {buildableMap.get(product.id)?.buildableQuantity ?? 0}
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={product.isActive ? "success" : "neutral"}>
                      {product.isActive ? "Active" : "Archived"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <Link href={`/admin/products/${product.id}/edit`} className="text-sm font-medium text-accent hover:underline">
                        Edit
                      </Link>
                      <form action={toggleProductActiveAction}>
                        <input type="hidden" name="id" value={product.id} />
                        <input type="hidden" name="isActive" value={String(product.isActive)} />
                        <Button variant="ghost" size="sm" type="submit">
                          {product.isActive ? "Archive" : "Activate"}
                        </Button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {products.length === 0 && <p className="py-8 text-center text-sm text-muted">No products yet.</p>}
      </Card>
    </div>
  );
}
