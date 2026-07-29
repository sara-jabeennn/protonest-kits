import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductImage } from "@/components/store/product-image";
import { DifficultyChip } from "@/components/store/status-badges";
import { formatPKR } from "@/lib/utils";
import type { ProductCardData } from "@/components/store/product-card";

/** The large, dominant tile in the homepage's asymmetric featured-products grid. */
export function FeaturedProductCard({ product }: { product: ProductCardData }) {
  const price = Number(product.price);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card-lg)] border border-border bg-surface transition-all duration-300 ease-out hover:-translate-y-1 hover:border-border-strong"
    >
      <div className="relative min-h-72 w-full flex-1 overflow-hidden sm:min-h-96">
        <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.035]">
          <ProductImage
            images={product.images}
            slug={product.slug}
            alt={product.name}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
        <div className="absolute left-4 top-4">
          <DifficultyChip difficulty={product.difficulty} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6 sm:p-8">
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-2">
          {product.category.name}
        </span>
        <h3 className="font-display text-3xl leading-tight text-foreground sm:text-4xl">{product.name}</h3>
        <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">{product.shortDescription}</p>
        <div className="mt-auto flex items-center justify-between pt-6">
          <span className="text-lg font-semibold text-foreground">{formatPKR(price)}</span>
          <span className="flex items-center gap-1.5 text-sm font-medium text-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-foreground">
            View kit
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
