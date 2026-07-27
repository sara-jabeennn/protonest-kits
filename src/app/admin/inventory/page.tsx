import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { getLowStockComponents } from "@/services/inventory.service";

export const metadata: Metadata = { title: "Inventory & Bottlenecks" };

export default async function AdminInventoryPage() {
  const [lowStock, products] = await Promise.all([
    getLowStockComponents(),
    prisma.product.findMany({
      where: { isActive: true },
      include: { components: { include: { component: true } } },
      orderBy: { name: "asc" },
    }),
  ]);

  const kitAvailability = products.map((product) => {
    let buildableQuantity = Infinity;
    let bottleneck: { name: string; required: number; stock: number } | null = null;

    for (const line of product.components) {
      const possible = Math.floor(line.component.stockQuantity / line.quantityRequired);
      if (possible < buildableQuantity) {
        buildableQuantity = possible;
        bottleneck = {
          name: line.component.name,
          required: line.quantityRequired,
          stock: line.component.stockQuantity,
        };
      }
    }

    return {
      id: product.id,
      name: product.name,
      buildableQuantity: product.components.length === 0 ? 0 : buildableQuantity,
      bottleneck,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-foreground">Inventory &amp; Bottlenecks</h1>

      <Card>
        <CardContent>
          <CardTitle>Low-stock components</CardTitle>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm admin-table">
              <thead className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="py-2 pr-4">Component</th>
                  <th className="py-2 pr-4">SKU</th>
                  <th className="py-2 pr-4">Stock</th>
                  <th className="py-2 pr-4">Reorder level</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Kits affected</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {lowStock.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-medium text-foreground">{c.name}</td>
                    <td className="py-3 pr-4 text-muted">{c.sku}</td>
                    <td className="py-3 pr-4 text-foreground">
                      {c.stockQuantity} {c.unit}
                    </td>
                    <td className="py-3 pr-4 text-muted">{c.reorderLevel}</td>
                    <td className="py-3 pr-4">
                      <Badge tone={c.stockQuantity === 0 ? "danger" : "warning"}>
                        {c.stockQuantity === 0 ? "Out of stock" : "Low stock"}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-foreground">{c.affectedProductCount}</td>
                    <td className="py-3 text-right">
                      <Link href={`/admin/components/${c.id}`} className="text-sm font-medium text-accent hover:underline">
                        Restock
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {lowStock.length === 0 && (
              <p className="py-8 text-center text-sm text-muted">No components are currently low on stock.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <CardTitle>Kit availability</CardTitle>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm admin-table">
              <thead className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="py-2 pr-4">Kit</th>
                  <th className="py-2 pr-4">Buildable quantity</th>
                  <th className="py-2 pr-4">Bottleneck component</th>
                  <th className="py-2 pr-4">Required qty</th>
                  <th className="py-2 pr-4">Bottleneck stock</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {kitAvailability.map((kit) => (
                  <tr key={kit.id}>
                    <td className="py-3 pr-4">
                      <Link href={`/admin/products/${kit.id}/edit`} className="font-medium text-foreground hover:text-accent">
                        {kit.name}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-foreground">{kit.buildableQuantity}</td>
                    <td className="py-3 pr-4 text-muted">{kit.bottleneck?.name ?? "—"}</td>
                    <td className="py-3 pr-4 text-muted">{kit.bottleneck?.required ?? "—"}</td>
                    <td className="py-3 pr-4 text-muted">{kit.bottleneck?.stock ?? "—"}</td>
                    <td className="py-3">
                      <Badge tone={kit.buildableQuantity === 0 ? "danger" : kit.buildableQuantity <= 5 ? "warning" : "success"}>
                        {kit.buildableQuantity === 0 ? "Out of stock" : kit.buildableQuantity <= 5 ? "Low" : "Healthy"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
