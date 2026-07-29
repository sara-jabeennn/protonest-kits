import Image from "next/image";
import { PackageSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { resolveProductImages } from "@/lib/product-images";

type ProductImageProps = {
  images: string[];
  slug: string;
  alt: string;
  imageIndex?: number;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  sizes?: string;
};

/**
 * Renders a product's real photograph on a warm, neutral canvas — the image itself is the
 * strongest visual element on the page. Falls back to a plain neutral icon (no grid, no glow,
 * no corner brackets) only when a product genuinely has no photo at all.
 */
export function ProductImage({
  images,
  slug,
  alt,
  imageIndex = 0,
  className,
  imageClassName,
  priority,
  sizes,
}: ProductImageProps) {
  const resolved = resolveProductImages(slug, images);
  const src = resolved[imageIndex] ?? resolved[0];

  return (
    <div className={cn("relative flex h-full w-full items-center justify-center bg-image-canvas", className)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className={cn("object-contain p-4", imageClassName)}
        />
      ) : (
        <div className="flex flex-col items-center gap-2 text-dark-text-on-light/30">
          <PackageSearch className="h-10 w-10" strokeWidth={1.25} />
          <span className="text-xs font-medium uppercase tracking-wide">No image yet</span>
        </div>
      )}
    </div>
  );
}
