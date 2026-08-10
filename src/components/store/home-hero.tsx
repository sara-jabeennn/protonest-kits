"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { EASE_EDITORIAL } from "@/components/motion/constants";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { MaskReveal } from "@/components/motion/mask-reveal";
import { LineReveal } from "@/components/motion/line-reveal";
import { HeroBackground } from "@/components/store/hero-background";

const lineVariants = {
  hidden: { y: "110%" },
  show: { y: "0%" },
};

const fadeVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function HomeHero({
  productImage,
  productName,
  productHref,
  categoryName,
  difficulty,
  componentCount,
  buildHours,
}: {
  productImage: string | null;
  productName: string;
  productHref: string;
  categoryName: string;
  difficulty: string;
  componentCount: number;
  buildHours: number;
}) {
  const reduceMotion = useReducedMotion();
  const imageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: imageRef,
    offset: ["start start", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 40]);

  // `initial={false}` (not `undefined`) skips the mount animation entirely, rendering straight
  // into the `animate` target. `animate` always resolves to the real visible target ("show"),
  // never `undefined` — `initial` only takes effect at mount, so if this component happened to
  // mount while `reduceMotion` was still resolving to its hydration-safe default of `false`, an
  // `animate: undefined` would strand it at its "hidden" mount state forever instead of ever
  // reaching "show".
  const stagger = (i: number, delay = 0.1) => ({
    variants: fadeVariants,
    initial: reduceMotion ? false : "hidden",
    animate: "show",
    transition: { duration: 0.65, delay: delay + i * 0.1, ease: EASE_EDITORIAL },
  });

  return (
    <section className="relative overflow-hidden border-b border-border bg-background">
      <HeroBackground />

      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:px-10 lg:py-0 xl:px-16">
        {/* Left: editorial text */}
        <div className="relative z-10 max-w-xl lg:py-24">
          <motion.p
            {...stagger(0, 0)}
            className="text-xs font-semibold uppercase tracking-[0.22em] text-accent"
          >
            Project kits / Built to be understood
          </motion.p>

          <h1 className="font-display mt-6 text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.98] tracking-tight text-foreground">
            <span className="block overflow-hidden">
              <motion.span
                variants={lineVariants}
                initial={reduceMotion ? false : "hidden"}
                animate="show"
                transition={{ duration: 0.8, delay: 0.15, ease: EASE_EDITORIAL }}
                className="block"
              >
                Build the thing.
              </motion.span>
            </span>
            <span className="block overflow-hidden text-muted">
              <motion.span
                variants={lineVariants}
                initial={reduceMotion ? false : "hidden"}
                animate="show"
                transition={{ duration: 0.8, delay: 0.28, ease: EASE_EDITORIAL }}
                className="block"
              >
                Understand how it works.
              </motion.span>
            </span>
          </h1>

          <motion.p {...stagger(1, 0.4)} className="mt-7 max-w-md text-lg leading-relaxed text-muted">
            Electronics, robotics and IoT kits designed for builders who want more than a
            finished result.
          </motion.p>

          <motion.div {...stagger(2, 0.4)} className="mt-9 flex flex-wrap items-center gap-4">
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

        {/* Right: spatial product stage — ivory layer, offset dark layer, real product photo */}
        <div ref={imageRef} className="relative -mx-4 h-[62vh] min-h-90 sm:mx-0 lg:h-[86vh] lg:max-h-[820px]">
          <motion.div
            aria-hidden
            className="absolute -bottom-3 -right-3 h-full w-full rounded-[var(--radius-card-lg)] bg-surface-2 sm:-bottom-4 sm:-right-4"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />

          <Link href={productHref} className="group relative block h-full w-full">
            <MaskReveal
              direction="up"
              delay={0.35}
              className="h-full w-full rounded-[var(--radius-card-lg)] bg-image-canvas"
              once
              trigger="mount"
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

              <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7">
                <LineReveal delay={0.9} className="mb-3" trigger="mount" />
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 1.05, ease: EASE_EDITORIAL }}
                  className="flex items-end justify-between gap-3"
                >
                  <dl className="flex items-center gap-5">
                    <div>
                      <dt className="text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/55">
                        Components
                      </dt>
                      <dd className="mt-0.5 text-sm font-semibold text-dark-text-on-light">{componentCount}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/55">
                        Build time
                      </dt>
                      <dd className="mt-0.5 text-sm font-semibold text-dark-text-on-light">{buildHours}h</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-medium uppercase tracking-wide text-dark-text-on-light/55">
                        Level
                      </dt>
                      <dd className="mt-0.5 text-sm font-semibold text-dark-text-on-light">{difficulty}</dd>
                    </div>
                  </dl>
                </motion.div>
              </div>
            </MaskReveal>
          </Link>
        </div>
      </div>
    </section>
  );
}
