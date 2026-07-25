import { z } from "zod";

export const difficultyEnum = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]);

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase, alphanumeric, hyphen-separated"),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  imageUrl: z.string().trim().max(300).optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export type CategoryInput = z.infer<typeof categorySchema>;

export const bomLineSchema = z.object({
  componentId: z.string().min(1, "Select a component"),
  quantityRequired: z.coerce.number().int().min(1, "Quantity must be at least 1"),
});

export const productSchema = z.object({
  name: z.string().trim().min(3).max(150),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(150)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase, alphanumeric, hyphen-separated"),
  sku: z.string().trim().min(2).max(60),
  shortDescription: z.string().trim().min(10).max(300),
  description: z.string().trim().min(20),
  price: z.coerce.number().positive("Price must be greater than zero"),
  compareAtPrice: z.coerce.number().positive().optional().nullable(),
  categoryId: z.string().min(1, "Select a category"),
  difficulty: difficultyEnum,
  estimatedBuildHours: z.coerce.number().positive().max(200),
  technologies: z.array(z.string().trim().min(1)).default([]),
  learningOutcomes: z.array(z.string().trim().min(1)).default([]),
  specifications: z.record(z.string(), z.string()).optional().nullable(),
  images: z.array(z.string().trim().min(1)).min(1, "Add at least one image"),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  components: z.array(bomLineSchema).min(1, "Add at least one BOM component"),
});

export type ProductInput = z.infer<typeof productSchema>;

export const componentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  sku: z.string().trim().min(2).max(60),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  stockQuantity: z.coerce.number().int().min(0, "Stock cannot be negative"),
  reorderLevel: z.coerce.number().int().min(0),
  unit: z.string().trim().min(1).max(20).default("pcs"),
  costPrice: z.coerce.number().positive().optional().nullable(),
  imageUrl: z.string().trim().max(300).optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export type ComponentInput = z.infer<typeof componentSchema>;

/** Editing a component never touches stockQuantity directly — that only ever changes through
 * a logged InventoryMovement (see adjustInventoryAction), so the edit form omits it entirely. */
export const componentUpdateSchema = componentSchema.omit({ stockQuantity: true });

export type ComponentUpdateInput = z.infer<typeof componentUpdateSchema>;

export const inventoryAdjustmentSchema = z.object({
  componentId: z.string().min(1),
  quantityChange: z.coerce.number().int().refine((v) => v !== 0, "Enter a non-zero quantity"),
  note: z.string().trim().max(300).optional().or(z.literal("")),
});

export type InventoryAdjustmentInput = z.infer<typeof inventoryAdjustmentSchema>;

export const productListQuerySchema = z.object({
  q: z.string().trim().max(150).optional(),
  category: z.string().trim().max(80).optional(),
  difficulty: difficultyEnum.optional(),
  technology: z.string().trim().max(80).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: z.coerce.boolean().optional(),
  sort: z.enum(["newest", "price-asc", "price-desc", "popular"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
});

export type ProductListQuery = z.infer<typeof productListQuerySchema>;
