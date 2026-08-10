"use client";

import { motion } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { useInViewSafe } from "@/components/motion/use-in-view-safe";
import { cn } from "@/lib/utils";
import { DURATION, EASE_EDITORIAL } from "@/components/motion/constants";

/**
 * Wraps a section boundary so an opaque panel sweeps away (top to bottom) the first time the
 * section scrolls into view, revealing the section underneath. Reserved for two or three major
 * boundaries on the homepage — not every section transition.
 *
 * Uses `useInView` + `animate` rather than the declarative `whileInView` prop (see MaskReveal for
 * why `whileInView` was found unreliable here) — the failure mode for a stuck curtain is worse
 * than most reveals, since it would leave an opaque panel permanently covering the whole section.
 */
export function SectionCurtain({
  children,
  className,
  panelClassName = "bg-background",
}: {
  children: ReactNode;
  className?: string;
  panelClassName?: string;
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInViewSafe(ref, { once: true, amount: 0.35 }, 1800);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      {children}
      {!reduceMotion && (
        <motion.div
          aria-hidden
          className={cn("pointer-events-none absolute inset-0 z-20 origin-top", panelClassName)}
          initial={{ scaleY: 1 }}
          animate={{ scaleY: inView ? 0 : 1 }}
          transition={{ duration: DURATION.slow, ease: EASE_EDITORIAL }}
        />
      )}
    </div>
  );
}
