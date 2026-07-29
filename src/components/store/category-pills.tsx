import Link from "next/link";
import { cn } from "@/lib/utils";

export function CategoryPills({
  categories,
  activeSlug,
  buildHref,
}: {
  categories: { slug: string; name: string }[];
  activeSlug?: string;
  buildHref: (categorySlug?: string) => string;
}) {
  return (
    <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      <Link
        href={buildHref(undefined)}
        className={cn(
          "shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors",
          !activeSlug
            ? "border-accent bg-accent text-accent-foreground"
            : "border-border text-muted hover:border-border-strong hover:text-foreground"
        )}
      >
        All kits
      </Link>
      {categories.map((category) => (
        <Link
          key={category.slug}
          href={buildHref(category.slug)}
          className={cn(
            "shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            activeSlug === category.slug
              ? "border-accent bg-accent text-accent-foreground"
              : "border-border text-muted hover:border-border-strong hover:text-foreground"
          )}
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}
