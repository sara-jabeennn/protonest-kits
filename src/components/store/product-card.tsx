import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ArrowUpRight } from "lucide-react";
import { DifficultyChip } from "@/components/store/status-badges";
import { ProductImage } from "@/components/store/product-image";
import { formatPKR, cn } from "@/lib/utils";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  price: number | string | Prisma.Decimal;
  compareAtPrice: number | string | Prisma.Decimal | null;
  images: string[];
  difficulty: string;
  buildableQuantity: number;
  category: { name: string; slug: string };
};

export function ProductCard({ product, className }: { product: ProductCardData; className?: string }) {
  const price = Number(product.price);
  const compareAt = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const outOfStock = product.buildableQuantity <= 0;
  const lowStock = !outOfStock && product.buildableQuantity <= 3;

  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-[var(--radius-card-lg)] border border-border bg-surface transition-all duration-300 ease-out hover:-translate-y-1 hover:border-border-strong",
        className
      )}
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.035]">
          <ProductImage
            images={product.images}
            slug={product.slug}
            alt={product.name}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        </div>
        <div className="absolute left-3 top-3">
          <DifficultyChip difficulty={product.difficulty} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-2">
          {product.category.name}
        </span>
        <h3 className="text-[17px] font-semibold leading-snug text-foreground">{product.name}</h3>
        <p className="line-clamp-1 text-sm text-muted">{product.shortDescription}</p>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-foreground">{formatPKR(price)}</span>
              {compareAt && compareAt > price && (
                <span className="text-sm text-muted-2 line-through">{formatPKR(compareAt)}</span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  outOfStock ? "bg-danger" : lowStock ? "bg-warning" : "bg-success"
                )}
                aria-hidden
              />
              {outOfStock ? "Out of stock" : lowStock ? `Only ${product.buildableQuantity} left` : "In stock"}
            </p>
          </div>

          <span className="mb-0.5 flex items-center gap-1 text-xs font-medium text-muted opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100">
            View kit
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
