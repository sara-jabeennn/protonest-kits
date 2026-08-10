import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductImage } from "@/components/store/product-image";
import { DifficultyChip } from "@/components/store/status-badges";
import { formatPKR } from "@/lib/utils";
import { MaskReveal } from "@/components/motion/mask-reveal";
import { LineReveal } from "@/components/motion/line-reveal";
import type { ProductCardData } from "@/components/store/product-card";

/**
 * The large, dominant tile in the homepage's asymmetric featured-products grid.
 *
 * The image stage uses a fixed `aspect-[4/3]` box (not `flex-1`, which previously let the box
 * grow to match the card's full row-span-2 height) and `object-contain` (not `object-cover`,
 * which previously cropped the product to fill that oversized box). The complete product is
 * always visible; the ivory canvas around it is deliberate negative space — corner brackets give
 * that space a designed, technical-stage feel instead of reading as empty.
 *
 * The content block overlaps the image on a negative margin (`-mt-7`) with its own rounded top
 * edge, so it reads as one layered "stage + panel" object rather than an image block stacked on
 * top of a separate slab of text — that overlap is what previously made the two halves feel
 * disconnected. The card's grid item also needs `self-start` (set on the `RevealItem` in
 * `page.tsx`) so it takes its own natural height instead of being stretched by CSS Grid's default
 * `align-items: stretch` to match the two small cards' combined height.
 */
export function FeaturedProductCard({ product }: { product: ProductCardData }) {
  const price = Number(product.price);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card-lg)] border border-border bg-surface transition-all duration-300 ease-out hover:-translate-y-1 hover:border-border-strong"
    >
      <MaskReveal direction="up" trigger="inherit" className="aspect-[4/3] w-full shrink-0">
        <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.02]">
          <ProductImage
            images={product.images}
            slug={product.slug}
            alt={product.name}
            priority
            imageClassName="object-contain p-8 sm:p-10"
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>

        {/* Technical stage brackets — give the ivory negative space around the product a
            deliberate, designed feel rather than reading as empty. */}
        <div
          className="pointer-events-none absolute left-4 top-4 h-5 w-5 border-l-2 border-t-2 opacity-40"
          style={{ borderColor: "var(--accent)" }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-4 right-4 h-5 w-5 border-b-2 border-r-2 opacity-40"
          style={{ borderColor: "var(--accent)" }}
          aria-hidden
        />

        <div className="absolute right-4 top-4">
          <DifficultyChip difficulty={product.difficulty} />
        </div>
      </MaskReveal>

      <div className="relative -mt-7 flex flex-1 flex-col gap-3 rounded-t-[22px] border-t border-border bg-surface p-6 shadow-[0_-16px_28px_-20px_rgba(0,0,0,0.45)] sm:p-7">
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-2">
          {product.category.name}
        </span>
        <h3 className="font-display text-[2rem] leading-[1.08] text-foreground sm:text-4xl">{product.name}</h3>
        <p className="max-w-md text-sm leading-relaxed text-muted line-clamp-2">{product.shortDescription}</p>

        <LineReveal delay={0.2} trigger="inherit" className="my-0.5 max-w-[6rem]" />

        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="text-lg font-semibold text-foreground">{formatPKR(price)}</span>
          <span className="flex items-center gap-1.5 rounded-full border border-border-strong px-3.5 py-2 text-xs font-medium text-foreground transition-all duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
            View kit
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
