"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/components/store/product-image";
import { resolveProductImages } from "@/lib/product-images";

export function ProductGallery({
  images,
  alt,
  slug,
}: {
  images: string[];
  alt: string;
  slug: string;
}) {
  const [active, setActive] = useState(0);
  const resolved = resolveProductImages(slug, images);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-4/3 w-full overflow-hidden rounded-[var(--radius-card-lg)] border border-border">
        <ProductImage
          images={images}
          slug={slug}
          alt={alt}
          imageIndex={active}
          priority
          sizes="(min-width: 1024px) 60vw, 100vw"
        />
      </div>
      {resolved.length > 1 && (
        <div className="flex gap-3">
          {resolved.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => setActive(i)}
              className={cn(
                "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-image-canvas transition-colors",
                active === i ? "border-accent" : "border-border hover:border-border-strong"
              )}
              aria-label={`View image ${i + 1}`}
            >
              <ProductImage images={images} slug={slug} alt="" imageIndex={i} sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
