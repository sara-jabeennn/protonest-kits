"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  componentSchema,
  componentUpdateSchema,
  inventoryAdjustmentSchema,
} from "@/lib/validations/catalogue";

export type ComponentActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

function fieldErrorsFrom(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0]?.toString();
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

function parseComponentForm(formData: FormData) {
  return componentSchema.safeParse({
    name: formData.get("name"),
    sku: formData.get("sku"),
    description: formData.get("description"),
    stockQuantity: formData.get("stockQuantity"),
    reorderLevel: formData.get("reorderLevel"),
    unit: formData.get("unit"),
    costPrice: formData.get("costPrice") || undefined,
    imageUrl: formData.get("imageUrl"),
    isActive: formData.get("isActive") === "on",
  });
}

function parseComponentUpdateForm(formData: FormData) {
  return componentUpdateSchema.safeParse({
    name: formData.get("name"),
    sku: formData.get("sku"),
    description: formData.get("description"),
    reorderLevel: formData.get("reorderLevel"),
    unit: formData.get("unit"),
    costPrice: formData.get("costPrice") || undefined,
    imageUrl: formData.get("imageUrl"),
    isActive: formData.get("isActive") === "on",
  });
}

export async function createComponentAction(
  _prevState: ComponentActionState,
  formData: FormData
): Promise<ComponentActionState> {
  await requireAdmin();
  const parsed = parseComponentForm(formData);
  if (!parsed.success) {
    return { error: "Please fix the errors below.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const existing = await prisma.component.findUnique({ where: { sku: parsed.data.sku } });
  if (existing) {
    return { error: "A component with this SKU already exists.", fieldErrors: { sku: "Already in use" } };
  }

  const component = await prisma.component.create({
    data: {
      name: parsed.data.name,
      sku: parsed.data.sku,
      description: parsed.data.description || null,
      stockQuantity: parsed.data.stockQuantity,
      reorderLevel: parsed.data.reorderLevel,
      unit: parsed.data.unit,
      costPrice: parsed.data.costPrice ?? null,
      imageUrl: parsed.data.imageUrl || null,
      isActive: parsed.data.isActive,
    },
  });

  if (parsed.data.stockQuantity > 0) {
    await prisma.inventoryMovement.create({
      data: {
        componentId: component.id,
        type: "MANUAL_ADJUSTMENT",
        quantityChange: parsed.data.stockQuantity,
        previousQuantity: 0,
        newQuantity: parsed.data.stockQuantity,
        note: "Initial stock on component creation",
      },
    });
  }

  revalidatePath("/admin/components");
  revalidatePath("/admin/inventory");
  return { success: true };
}

export async function updateComponentAction(
  _prevState: ComponentActionState,
  formData: FormData
): Promise<ComponentActionState> {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { error: "Missing component id." };

  const parsed = parseComponentUpdateForm(formData);
  if (!parsed.success) {
    return { error: "Please fix the errors below.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const existing = await prisma.component.findFirst({ where: { sku: parsed.data.sku, NOT: { id } } });
  if (existing) {
    return { error: "A component with this SKU already exists.", fieldErrors: { sku: "Already in use" } };
  }

  // Stock quantity itself is changed only through adjustInventoryAction (so every change is
  // logged as an InventoryMovement) — editing the component form does not touch stock directly.
  await prisma.component.update({
    where: { id },
    data: {
      name: parsed.data.name,
      sku: parsed.data.sku,
      description: parsed.data.description || null,
      reorderLevel: parsed.data.reorderLevel,
      unit: parsed.data.unit,
      costPrice: parsed.data.costPrice ?? null,
      imageUrl: parsed.data.imageUrl || null,
      isActive: parsed.data.isActive,
    },
  });

  revalidatePath("/admin/components");
  revalidatePath(`/admin/components/${id}`);
  revalidatePath("/admin/inventory");
  return { success: true };
}

export async function adjustInventoryAction(
  _prevState: ComponentActionState,
  formData: FormData
): Promise<ComponentActionState> {
  const admin = await requireAdmin();
  const parsed = inventoryAdjustmentSchema.safeParse({
    componentId: formData.get("componentId"),
    quantityChange: formData.get("quantityChange"),
    note: formData.get("note"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid adjustment." };
  }

  const { componentId, quantityChange, note } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      if (quantityChange < 0) {
        const result = await tx.component.updateMany({
          where: { id: componentId, stockQuantity: { gte: -quantityChange } },
          data: { stockQuantity: { increment: quantityChange } },
        });
        if (result.count === 0) {
          throw new Error("Adjustment would take stock below zero.");
        }
      } else {
        await tx.component.update({
          where: { id: componentId },
          data: { stockQuantity: { increment: quantityChange } },
        });
      }

      const updated = await tx.component.findUniqueOrThrow({ where: { id: componentId } });
      const newQuantity = updated.stockQuantity;
      const previousQuantity = newQuantity - quantityChange;

      await tx.inventoryMovement.create({
        data: {
          componentId,
          type: "MANUAL_ADJUSTMENT",
          quantityChange,
          previousQuantity,
          newQuantity,
          note: note || null,
          performedByUserId: admin.id,
        },
      });
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not adjust inventory." };
  }

  revalidatePath("/admin/components");
  revalidatePath(`/admin/components/${componentId}`);
  revalidatePath("/admin/inventory");
  revalidatePath("/products");
  return { success: true };
}
