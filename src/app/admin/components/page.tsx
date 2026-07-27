import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { ComponentsManager } from "@/components/admin/components-manager";

export const metadata: Metadata = { title: "Components" };

export default async function AdminComponentsPage() {
  const components = await prisma.component.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      sku: true,
      stockQuantity: true,
      reorderLevel: true,
      unit: true,
      isActive: true,
    },
  });

  return <ComponentsManager components={components} />;
}
