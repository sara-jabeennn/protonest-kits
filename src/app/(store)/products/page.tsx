import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/store/product-card";
import { ProductFilters } from "@/components/store/product-filters";
import { Pagination } from "@/components/store/pagination";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { productListQuerySchema } from "@/lib/validations/catalogue";
import { getCategories, getDistinctTechnologies, listProducts } from "@/services/catalogue.service";
import { PackageSearch } from "lucide-react";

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

  const query = parsed.success
    ? parsed.data
    : { sort: "newest" as const, page: 1 };

  const [{ products, total, page, totalPages }, categories, technologies] = await Promise.all([
    listProducts(query),
    getCategories(),
    getDistinctTechnologies(),
  ]);

  function buildHref(targetPage: number) {
    const params = new URLSearchParams();
    if (query.q) params.set("q", query.q);
    if (query.category) params.set("category", query.category);
    if (query.difficulty) params.set("difficulty", query.difficulty);
    if (query.technology) params.set("technology", query.technology);
    if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
    if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
    if (query.inStock) params.set("inStock", "true");
    if (query.sort !== "newest") params.set("sort", query.sort);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  return (
    <Container className="py-10 sm:py-14">
      <div className="mb-10 border-b border-border pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Catalogue</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Shop All Kits
        </h1>
        <p className="mt-2 text-muted">
          {query.q ? (
            <>
              {total} result{total === 1 ? "" : "s"} for &ldquo;{query.q}&rdquo;
            </>
          ) : (
            `${total} project kit${total === 1 ? "" : "s"} available`
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[280px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <ProductFilters
            categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
            technologies={technologies}
          />
        </aside>

        <div>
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
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
            </>
          )}
        </div>
      </div>
    </Container>
  );
}
