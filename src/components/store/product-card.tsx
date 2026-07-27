import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Card } from "@/components/ui/card";
import { DifficultyBadge, StockBadge } from "@/components/store/status-badges";
import { ProductMedia } from "@/components/store/product-visual";
import { formatPKR } from "@/lib/utils";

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

export function ProductCard({ product }: { product: ProductCardData }) {
  const price = Number(product.price);
  const compareAt = product.compareAtPrice ? Number(product.compareAtPrice) : null;

  return (
    <Card className="group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-glow)]">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-4/3 w-full overflow-hidden">
          <div className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.04]">
            <ProductMedia
              images={product.images}
              categorySlug={product.category.slug}
              alt={product.name}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 100vw"
            />
          </div>
          <div className="absolute left-3 top-3">
            <DifficultyBadge difficulty={product.difficulty} />
          </div>
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-2">
          {product.category.name}
        </span>
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-foreground transition-colors group-hover:text-accent">
            {product.name}
          </h3>
        </Link>
        <p className="line-clamp-2 text-sm text-muted">{product.shortDescription}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-foreground">{formatPKR(price)}</span>
            {compareAt && compareAt > price && (
              <span className="text-sm text-muted-2 line-through">{formatPKR(compareAt)}</span>
            )}
          </div>
          <StockBadge buildableQuantity={product.buildableQuantity} />
        </div>
      </div>
    </Card>
  );
}
