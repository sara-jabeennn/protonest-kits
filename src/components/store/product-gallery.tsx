"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ProductMedia } from "@/components/store/product-visual";

export function ProductGallery({
  images,
  alt,
  categorySlug,
  componentCount,
}: {
  images: string[];
  alt: string;
  categorySlug: string;
  componentCount?: number;
}) {
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-4/3 w-full overflow-hidden rounded-[var(--radius-card-lg)] border border-border">
        <ProductMedia
          images={images}
          categorySlug={categorySlug}
          alt={alt}
          variant={active === 1 ? "bom" : "hero"}
          imageIndex={active}
          componentCount={componentCount}
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-3">
          {images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => setActive(i)}
              className={cn(
                "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors",
                active === i ? "border-accent" : "border-border hover:border-border-strong"
              )}
              aria-label={`View image ${i + 1}`}
            >
              <ProductMedia
                images={images}
                categorySlug={categorySlug}
                alt=""
                variant={i === 1 ? "bom" : "thumb"}
                imageIndex={i}
                componentCount={componentCount}
                sizes="64px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
