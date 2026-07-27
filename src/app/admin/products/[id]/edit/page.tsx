import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductForm } from "@/components/admin/product-form";
import { updateProductAction } from "@/features/admin/product-actions";
import { prisma } from "@/lib/db";
import { getProductBuildableQuantity } from "@/services/inventory.service";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id }, select: { name: true } });
  return { title: product ? `Edit ${product.name}` : "Edit Product" };
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;

  const [product, categories, components, buildable] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { components: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.component.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, unit: true },
    }),
    getProductBuildableQuantity(id),
  ]);

  if (!product) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-foreground">Edit {product.name}</h1>
        <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-border bg-surface px-4 py-2 text-sm">
          <span className="text-muted">Calculated buildable quantity:</span>
          <Badge tone={buildable.buildableQuantity > 0 ? "success" : "danger"}>
            {buildable.buildableQuantity} unit(s)
          </Badge>
          {buildable.bottleneck && (
            <span className="text-muted">Bottleneck: {buildable.bottleneck.componentName}</span>
          )}
        </div>
      </div>

      <Card>
        <CardContent>
          <ProductForm
            action={updateProductAction}
            categories={categories}
            components={components}
            product={{
              ...product,
              price: product.price.toString(),
              compareAtPrice: product.compareAtPrice?.toString() ?? null,
              estimatedBuildHours: product.estimatedBuildHours.toString(),
              components: product.components.map((c) => ({
                componentId: c.componentId,
                quantityRequired: c.quantityRequired,
              })),
            }}
            submitLabel="Update product"
          />
        </CardContent>
      </Card>
    </div>
  );
}
