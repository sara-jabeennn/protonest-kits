"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { EASE_EDITORIAL } from "@/components/motion/reveal";

const textVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

export function HomeHero({
  productImage,
  productName,
  productHref,
  categoryName,
  difficulty,
}: {
  productImage: string | null;
  productName: string;
  productHref: string;
  categoryName: string;
  difficulty: string;
}) {
  const reduceMotion = useReducedMotion();
  const imageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: imageRef,
    offset: ["start start", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 40]);

  const stagger = (i: number) => ({
    variants: textVariants,
    initial: reduceMotion ? undefined : "hidden",
    animate: reduceMotion ? undefined : "show",
    transition: { duration: 0.65, delay: 0.1 + i * 0.1, ease: EASE_EDITORIAL },
  });

  return (
    <section className="relative overflow-hidden border-b border-border bg-background">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:px-10 lg:py-0 xl:px-16">
        {/* Left: editorial text */}
        <div className="relative z-10 max-w-xl lg:py-24">
          <motion.p
            {...stagger(0)}
            className="text-xs font-semibold uppercase tracking-[0.22em] text-accent"
          >
            Project kits / Built to be understood
          </motion.p>

          <h1 className="font-display mt-6 text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.98] tracking-tight text-foreground">
            <motion.span {...stagger(1)} className="block">
              Build the thing.
            </motion.span>
            <motion.span {...stagger(2)} className="block text-muted">
              Understand how it works.
            </motion.span>
          </h1>

          <motion.p {...stagger(3)} className="mt-7 max-w-md text-lg leading-relaxed text-muted">
            Electronics, robotics and IoT kits designed for builders who want more than a
            finished result.
          </motion.p>

          <motion.div {...stagger(4)} className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/products"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-card)] bg-accent px-6 text-base font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              Explore the kits
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/about"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-card)] border border-border px-6 text-base font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
            >
              How ProtoNest works
            </Link>
          </motion.div>
        </div>

        {/* Right: product photograph on ivory canvas, dominant in the composition */}
        <div ref={imageRef} className="relative -mx-4 h-[60vh] min-h-90 sm:mx-0 lg:h-[86vh] lg:max-h-[820px]">
          <Link href={productHref} className="group block h-full w-full">
            <motion.div
              className="relative h-full w-full overflow-hidden bg-image-canvas sm:rounded-[var(--radius-card-lg)]"
              initial={reduceMotion ? undefined : { clipPath: "inset(4% 4% 4% 4% round 12px)", scale: 1.04 }}
              animate={reduceMotion ? undefined : { clipPath: "inset(0% 0% 0% 0% round 12px)", scale: 1 }}
              transition={{ duration: 1.1, ease: EASE_EDITORIAL, delay: 0.15 }}
            >
              <motion.div style={reduceMotion ? undefined : { y: parallaxY }} className="absolute inset-0">
                {productImage ? (
                  <Image
                    src={productImage}
                    alt={productName}
                    fill
                    priority
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-contain p-8 transition-transform duration-500 group-hover:scale-[1.02] sm:p-12"
                  />
                ) : null}
              </motion.div>

              <div className="absolute left-5 top-5 rounded-full border border-border-light-strong bg-image-canvas/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-dark-text-on-light backdrop-blur-sm sm:left-7 sm:top-7">
                {categoryName}
              </div>
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between sm:bottom-7 sm:left-7 sm:right-7">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-dark-text-on-light/60">
                    Featured build
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-dark-text-on-light">{productName}</p>
                </div>
                <span className="rounded-full border border-border-light-strong bg-image-canvas/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-dark-text-on-light">
                  {difficulty}
                </span>
              </div>
            </motion.div>
          </Link>
        </div>
      </div>
    </section>
  );
}
