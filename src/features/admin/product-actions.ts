"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { productSchema } from "@/lib/validations/catalogue";

export type ProductActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

function safeJsonParse(value: FormDataEntryValue | null): unknown {
  if (typeof value !== "string" || !value) return undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function splitLines(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string") return [];
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function splitCsv(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function parseSpecifications(value: FormDataEntryValue | null): Record<string, string> {
  const specs: Record<string, string> = {};
  for (const line of splitLines(value)) {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex === -1) continue;
    const key = line.slice(0, separatorIndex).trim();
    const val = line.slice(separatorIndex + 1).trim();
    if (key && val) specs[key] = val;
  }
  return specs;
}

function parseProductForm(formData: FormData) {
  return productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    sku: formData.get("sku"),
    shortDescription: formData.get("shortDescription"),
    description: formData.get("description"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice") || undefined,
    categoryId: formData.get("categoryId"),
    difficulty: formData.get("difficulty"),
    estimatedBuildHours: formData.get("estimatedBuildHours"),
    technologies: splitCsv(formData.get("technologies")),
    learningOutcomes: splitLines(formData.get("learningOutcomes")),
    specifications: parseSpecifications(formData.get("specifications")),
    images: safeJsonParse(formData.get("imagesJson")) ?? [],
    isFeatured: formData.get("isFeatured") === "on",
    isActive: formData.get("isActive") === "on",
    components: safeJsonParse(formData.get("componentsJson")) ?? [],
  });
}

function fieldErrorsFrom(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0]?.toString();
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

async function assertUniqueSlugAndSku(slug: string, sku: string, excludeId?: string) {
  const [slugTaken, skuTaken] = await Promise.all([
    prisma.product.findFirst({ where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) } }),
    prisma.product.findFirst({ where: { sku, ...(excludeId ? { NOT: { id: excludeId } } : {}) } }),
  ]);
  const fieldErrors: Record<string, string> = {};
  if (slugTaken) fieldErrors.slug = "Already in use";
  if (skuTaken) fieldErrors.sku = "Already in use";
  return fieldErrors;
}

export async function createProductAction(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  await requireAdmin();
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { error: "Please fix the errors below.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const dupeErrors = await assertUniqueSlugAndSku(parsed.data.slug, parsed.data.sku);
  if (Object.keys(dupeErrors).length > 0) {
    return { error: "Slug or SKU already in use.", fieldErrors: dupeErrors };
  }

  const componentIds = parsed.data.components.map((c) => c.componentId);
  const validComponents = await prisma.component.count({ where: { id: { in: componentIds } } });
  if (validComponents !== new Set(componentIds).size) {
    return { error: "One or more selected components are invalid." };
  }

  const product = await prisma.product.create({
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      sku: parsed.data.sku,
      shortDescription: parsed.data.shortDescription,
      description: parsed.data.description,
      price: parsed.data.price,
      compareAtPrice: parsed.data.compareAtPrice ?? null,
      categoryId: parsed.data.categoryId,
      difficulty: parsed.data.difficulty,
      estimatedBuildHours: parsed.data.estimatedBuildHours,
      technologies: parsed.data.technologies,
      learningOutcomes: parsed.data.learningOutcomes,
      specifications: parsed.data.specifications ?? undefined,
      images: parsed.data.images,
      isFeatured: parsed.data.isFeatured,
      isActive: parsed.data.isActive,
      components: {
        create: parsed.data.components.map((c) => ({
          componentId: c.componentId,
          quantityRequired: c.quantityRequired,
        })),
      },
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect(`/admin/products/${product.id}/edit`);
}

export async function updateProductAction(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { error: "Missing product id." };

  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { error: "Please fix the errors below.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const dupeErrors = await assertUniqueSlugAndSku(parsed.data.slug, parsed.data.sku, id);
  if (Object.keys(dupeErrors).length > 0) {
    return { error: "Slug or SKU already in use.", fieldErrors: dupeErrors };
  }

  const componentIds = parsed.data.components.map((c) => c.componentId);
  const validComponents = await prisma.component.count({ where: { id: { in: componentIds } } });
  if (validComponents !== new Set(componentIds).size) {
    return { error: "One or more selected components are invalid." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        sku: parsed.data.sku,
        shortDescription: parsed.data.shortDescription,
        description: parsed.data.description,
        price: parsed.data.price,
        compareAtPrice: parsed.data.compareAtPrice ?? null,
        categoryId: parsed.data.categoryId,
        difficulty: parsed.data.difficulty,
        estimatedBuildHours: parsed.data.estimatedBuildHours,
        technologies: parsed.data.technologies,
        learningOutcomes: parsed.data.learningOutcomes,
        specifications: parsed.data.specifications ?? undefined,
        images: parsed.data.images,
        isFeatured: parsed.data.isFeatured,
        isActive: parsed.data.isActive,
      },
    });

    await tx.productComponent.deleteMany({ where: { productId: id } });
    await tx.productComponent.createMany({
      data: parsed.data.components.map((c) => ({
        productId: id,
        componentId: c.componentId,
        quantityRequired: c.quantityRequired,
      })),
    });
  });

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}/edit`);
  revalidatePath("/products");
  return { success: true };
}

export async function toggleProductActiveAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = formData.get("id");
  const isActive = formData.get("isActive") === "true";
  if (typeof id !== "string" || !id) return;

  await prisma.product.update({ where: { id }, data: { isActive: !isActive } });
  revalidatePath("/admin/products");
  revalidatePath("/products");
}
