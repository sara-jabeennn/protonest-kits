import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ComponentForm } from "@/components/admin/component-form";
import { AdjustInventoryForm } from "@/components/admin/adjust-inventory-form";
import { updateComponentAction } from "@/features/admin/component-actions";
import { getAffectedProductsForComponent } from "@/services/inventory.service";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const component = await prisma.component.findUnique({ where: { id }, select: { name: true } });
  return { title: component ? component.name : "Component" };
}

export default async function AdminComponentDetailPage({ params }: Props) {
  const { id } = await params;

  const [component, affectedProducts, movements] = await Promise.all([
    prisma.component.findUnique({ where: { id } }),
    getAffectedProductsForComponent(id),
    prisma.inventoryMovement.findMany({
      where: { componentId: id },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  if (!component) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/components" className="flex items-center gap-2 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back to components
      </Link>

      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-foreground">{component.name}</h1>
        <Badge tone={component.stockQuantity <= component.reorderLevel ? "danger" : "success"}>
          {component.stockQuantity} {component.unit} in stock
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardContent>
            <CardTitle>Edit component</CardTitle>
            <div className="mt-4">
              <ComponentForm
                action={updateComponentAction}
                component={{ ...component, costPrice: component.costPrice?.toString() ?? null }}
                submitLabel="Update component"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <CardTitle>Adjust inventory</CardTitle>
            <div className="mt-4">
              <AdjustInventoryForm componentId={component.id} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent>
          <CardTitle>Kits using this component</CardTitle>
          <ul className="mt-4 divide-y divide-border">
            {affectedProducts.map((line) => (
              <li key={line.product.id} className="flex items-center justify-between py-3 text-sm">
                <Link href={`/admin/products/${line.product.id}/edit`} className="font-medium text-foreground hover:text-accent">
                  {line.product.name}
                </Link>
                <span className="text-muted">Requires {line.quantityRequired} per kit</span>
              </li>
            ))}
            {affectedProducts.length === 0 && (
              <p className="py-4 text-sm text-muted">No kits currently use this component.</p>
            )}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <CardTitle>Inventory history</CardTitle>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm admin-table">
              <thead className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Change</th>
                  <th className="py-2 pr-4">Balance</th>
                  <th className="py-2">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 pr-4 text-muted">{formatDateTime(m.createdAt)}</td>
                    <td className="py-2 pr-4">{m.type.replaceAll("_", " ")}</td>
                    <td className={`py-2 pr-4 font-medium ${m.quantityChange >= 0 ? "text-success" : "text-danger"}`}>
                      {m.quantityChange >= 0 ? "+" : ""}
                      {m.quantityChange}
                    </td>
                    <td className="py-2 pr-4">{m.newQuantity}</td>
                    <td className="py-2 text-muted">{m.note ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {movements.length === 0 && <p className="py-4 text-sm text-muted">No inventory movements yet.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
