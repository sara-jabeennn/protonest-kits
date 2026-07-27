import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { ProductForm } from "@/components/admin/product-form";
import { createProductAction } from "@/features/admin/product-actions";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "New Product" };

export default async function NewProductPage() {
  const [categories, components] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.component.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, unit: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-foreground">New Product</h1>
      <Card>
        <CardContent>
          <ProductForm
            action={createProductAction}
            categories={categories}
            components={components}
            submitLabel="Create product"
          />
        </CardContent>
      </Card>
    </div>
  );
}
