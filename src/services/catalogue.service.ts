import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import type { ProductListQuery } from "@/lib/validations/catalogue";
import { getProductsBuildableQuantities } from "@/services/inventory.service";

export const PAGE_SIZE = 9;

const activeProductInclude = {
  category: true,
  _count: { select: { components: true } },
} satisfies Prisma.ProductInclude;

export async function listProducts(query: ProductListQuery) {
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { shortDescription: { contains: query.q, mode: "insensitive" } },
      { technologies: { has: query.q } },
    ];
  }
  if (query.category) {
    where.category = { slug: query.category };
  }
  if (query.difficulty) {
    where.difficulty = query.difficulty;
  }
  if (query.technology) {
    where.technologies = { has: query.technology };
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.price = {
      ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
    };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    query.sort === "price-asc"
      ? { price: "asc" }
      : query.sort === "price-desc"
        ? { price: "desc" }
        : { createdAt: "desc" };

  const allMatching = await prisma.product.findMany({
    where,
    include: activeProductInclude,
    orderBy,
  });

  let filtered = allMatching;

  if (query.inStock) {
    const buildableMap = await getProductsBuildableQuantities(allMatching.map((p) => p.id));
    filtered = allMatching.filter((p) => (buildableMap.get(p.id)?.buildableQuantity ?? 0) > 0);
  }

  if (query.sort === "popular") {
    const popularity = await prisma.orderItem.groupBy({
      by: ["productId"],
      where: { productId: { in: filtered.map((p) => p.id) } },
      _sum: { quantity: true },
    });
    const popularityMap = new Map(
      popularity.map((p) => [p.productId, p._sum.quantity ?? 0])
    );
    filtered = [...filtered].sort(
      (a, b) => (popularityMap.get(b.id) ?? 0) - (popularityMap.get(a.id) ?? 0)
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  const buildableMap = await getProductsBuildableQuantities(pageItems.map((p) => p.id));
  const products = pageItems.map((p) => ({
    ...p,
    buildableQuantity: buildableMap.get(p.id)?.buildableQuantity ?? 0,
  }));

  return { products, total, page, totalPages, pageSize: PAGE_SIZE };
}

export async function getCategories() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });
}

export async function getDistinctTechnologies(): Promise<string[]> {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { technologies: true },
  });
  const set = new Set<string>();
  for (const p of products) for (const t of p.technologies) set.add(t);
  return Array.from(set).sort();
}

export async function getPriceRange(): Promise<{ min: number; max: number }> {
  const agg = await prisma.product.aggregate({
    where: { isActive: true },
    _min: { price: true },
    _max: { price: true },
  });
  return {
    min: agg._min.price?.toNumber() ?? 0,
    max: agg._max.price?.toNumber() ?? 0,
  };
}

export async function getProductDetailBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      components: { include: { component: true }, orderBy: { id: "asc" } },
    },
  });
  if (!product || !product.isActive) return null;

  const buildableMap = await getProductsBuildableQuantities([product.id]);
  const buildableInfo = buildableMap.get(product.id) ?? { buildableQuantity: 0, bottleneck: null };

  const related = await prisma.product.findMany({
    where: { isActive: true, categoryId: product.categoryId, id: { not: product.id } },
    include: activeProductInclude,
    take: 4,
  });
  const relatedBuildable = await getProductsBuildableQuantities(related.map((p) => p.id));
  const relatedProducts = related.map((p) => ({
    ...p,
    buildableQuantity: relatedBuildable.get(p.id)?.buildableQuantity ?? 0,
  }));

  return {
    product,
    buildableQuantity: buildableInfo.buildableQuantity,
    bottleneck: buildableInfo.bottleneck,
    relatedProducts,
  };
}

export async function getFeaturedProducts(limit = 4) {
  const products = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    include: activeProductInclude,
    take: limit,
    orderBy: { createdAt: "desc" },
  });
  const buildableMap = await getProductsBuildableQuantities(products.map((p) => p.id));
  return products.map((p) => ({
    ...p,
    buildableQuantity: buildableMap.get(p.id)?.buildableQuantity ?? 0,
  }));
}

export async function getBestSellingProducts(limit = 4) {
  const grouped = await prisma.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: limit,
  });
  const ids = grouped.map((g) => g.productId).filter((id): id is string => Boolean(id));
  if (ids.length === 0) return [];

  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    include: activeProductInclude,
  });
  const buildableMap = await getProductsBuildableQuantities(products.map((p) => p.id));
  const byId = new Map(products.map((p) => [p.id, p]));

  return ids
    .map((id) => byId.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => ({ ...p, buildableQuantity: buildableMap.get(p.id)?.buildableQuantity ?? 0 }));
}

/** Real counts for the homepage's shared-component-inventory section — never hard-coded. */
export async function getCatalogueStats() {
  const [componentCount, productCount, bomLineCount] = await Promise.all([
    prisma.component.count({ where: { isActive: true } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.productComponent.count({ where: { product: { isActive: true } } }),
  ]);
  return { componentCount, productCount, bomLineCount };
}

export async function getProductsByDifficulty(difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED", limit = 3) {
  const products = await prisma.product.findMany({
    where: { isActive: true, difficulty },
    include: activeProductInclude,
    take: limit,
    orderBy: { createdAt: "desc" },
  });
  const buildableMap = await getProductsBuildableQuantities(products.map((p) => p.id));
  return products.map((p) => ({
    ...p,
    buildableQuantity: buildableMap.get(p.id)?.buildableQuantity ?? 0,
  }));
}
