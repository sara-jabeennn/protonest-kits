import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LineReveal } from "@/components/motion/line-reveal";

const POINTS = ["Documented builds", "Reusable components", "Beginner to advanced"];

/**
 * Sits beneath the featured product card in the homepage's "Kits worth building" grid, filling
 * the space that the two (taller, stacked) right-side product cards would otherwise leave empty
 * on the left. Deliberately not another bordered card — plain typography continuing the section's
 * existing near-black background, so it reads as an editorial statement rather than a product
 * tile competing for the same visual slot.
 */
export function FeaturedEditorial() {
  return (
    <div className="flex h-full flex-col justify-center gap-5 px-1 py-6 sm:px-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Why these builds</p>
        <h3 className="font-display mt-3 text-3xl leading-[1.12] text-foreground sm:text-4xl">
          Built to teach,
          <br />
          not just assemble.
        </h3>
      </div>

      <p className="max-w-sm text-sm leading-relaxed text-muted">
        Every featured kit combines physical components, guided construction and a clear
        explanation of how the complete system works.
      </p>

      <LineReveal className="max-w-[6rem]" />

      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {POINTS.map((point) => (
          <li key={point} className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-2">
            {point}
          </li>
        ))}
      </ul>

      <Link
        href="/products"
        className="group mt-1 flex w-fit items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-accent"
      >
        Explore all kits
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
      </Link>
    </div>
  );
}
