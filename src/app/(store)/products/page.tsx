import type { Metadata } from "next";
import Link from "next/link";
import { X, PackageSearch } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { FilterDrawer } from "@/components/store/filter-drawer";
import { SortSelect } from "@/components/store/sort-select";
import { CategoryPills } from "@/components/store/category-pills";
import { Pagination } from "@/components/store/pagination";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { productListQuerySchema } from "@/lib/validations/catalogue";
import { DIFFICULTY_LABELS } from "@/lib/utils";
import { getCategories, getDistinctTechnologies, listProducts } from "@/services/catalogue.service";

export const metadata: Metadata = {
  title: "Shop All Kits",
  description: "Browse the full ProtoNest Kits catalogue of Arduino, IoT, Robotics, and Raspberry Pi project kits.",
};

type SearchParams = { [key: string]: string | string[] | undefined };

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const rawParams = await searchParams;

  const parsed = productListQuerySchema.safeParse({
    q: first(rawParams.q),
    category: first(rawParams.category),
    difficulty: first(rawParams.difficulty),
    technology: first(rawParams.technology),
    minPrice: first(rawParams.minPrice),
    maxPrice: first(rawParams.maxPrice),
    inStock: first(rawParams.inStock),
    sort: first(rawParams.sort),
    page: first(rawParams.page),
  });

  const query = parsed.success ? parsed.data : { sort: "newest" as const, page: 1 };

  const [{ products, total, page, totalPages }, categories, technologies] = await Promise.all([
    listProducts(query),
    getCategories(),
    getDistinctTechnologies(),
  ]);

  function buildParams() {
    const params = new URLSearchParams();
    if (query.q) params.set("q", query.q);
    if (query.category) params.set("category", query.category);
    if (query.difficulty) params.set("difficulty", query.difficulty);
    if (query.technology) params.set("technology", query.technology);
    if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
    if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
    if (query.inStock) params.set("inStock", "true");
    if (query.sort !== "newest") params.set("sort", query.sort);
    return params;
  }

  function buildHref(targetPage: number) {
    const params = buildParams();
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  function buildCategoryHref(categorySlug?: string) {
    const params = buildParams();
    params.delete("page");
    if (categorySlug) params.set("category", categorySlug);
    else params.delete("category");
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  function hrefWithout(key: string) {
    const params = buildParams();
    params.delete("page");
    params.delete(key);
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  const activeChips: { key: string; label: string }[] = [];
  if (query.difficulty) activeChips.push({ key: "difficulty", label: DIFFICULTY_LABELS[query.difficulty] ?? query.difficulty });
  if (query.technology) activeChips.push({ key: "technology", label: query.technology });
  if (query.minPrice !== undefined) activeChips.push({ key: "minPrice", label: `Min Rs ${query.minPrice}` });
  if (query.maxPrice !== undefined) activeChips.push({ key: "maxPrice", label: `Max Rs ${query.maxPrice}` });
  if (query.inStock) activeChips.push({ key: "inStock", label: "In stock only" });

  const hasAnyFilter = Boolean(
    query.q || query.category || activeChips.length > 0
  );

  return (
    <Container className="py-10 sm:py-14">
      <div className="mb-8 border-b border-border pb-8">
        <h1 className="font-display text-4xl leading-tight text-foreground sm:text-5xl">
          Shop all kits
        </h1>
        <p className="mt-3 text-muted">
          {query.q ? (
            <>
              {total} result{total === 1 ? "" : "s"} for &ldquo;{query.q}&rdquo;
            </>
          ) : (
            `${total} project kit${total === 1 ? "" : "s"} available`
          )}
        </p>
      </div>

      <div className="mb-6">
        <CategoryPills categories={categories} activeSlug={query.category} buildHref={buildCategoryHref} />
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <Link
              key={chip.key}
              href={hrefWithout(chip.key)}
              className="flex items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-danger hover:text-danger"
            >
              {chip.label}
              <X className="h-3 w-3" />
            </Link>
          ))}
          {hasAnyFilter && (
            <Link href="/products" className="text-xs font-medium text-muted underline underline-offset-2 hover:text-foreground">
              Clear all
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          <SortSelect />
          <FilterDrawer technologies={technologies} />
        </div>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-10 w-10" />}
          title="No kits match your filters"
          description="Try adjusting or clearing your filters to see more results."
          action={
            <Link href="/products" className="text-sm font-medium text-accent hover:underline">
              Clear all filters
            </Link>
          }
        />
      ) : (
        <>
          <RevealGroup className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <RevealItem key={product.id}>
                <ProductCard product={product} className="h-full" />
              </RevealItem>
            ))}
          </RevealGroup>
          <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
        </>
      )}
    </Container>
  );
}
