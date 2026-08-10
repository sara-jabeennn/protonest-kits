"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { useInViewSafe } from "@/components/motion/use-in-view-safe";
import { cn } from "@/lib/utils";
import { DURATION, EASE_EDITORIAL, VIEWPORT_DEFAULT } from "@/components/motion/constants";

/**
 * A single thin horizontal orange line that draws itself in via stroke-dash animation the first
 * time it scrolls into view. Used sparingly — the hero product stage, the featured card, the
 * final CTA, and the footer each use exactly one.
 */
export function LineReveal({
  className,
  delay = 0,
  strokeWidth = 1.5,
  trigger = "viewport",
}: {
  className?: string;
  delay?: number;
  strokeWidth?: number;
  /**
   * "mount" for lines inside always-visible-at-load content (e.g. the hero). "viewport" (default)
   * uses `useInView` + `animate` (proven reliable here — see MaskReveal for why this replaced the
   * declarative `whileInView` prop). "inherit" for a LineReveal nested inside a
   * Reveal/RevealGroup/RevealItem — it renders no observer of its own and inherits the ancestor's
   * propagated hidden/show state instead.
   */
  trigger?: "viewport" | "mount" | "inherit";
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInViewSafe(ref, { once: true, amount: VIEWPORT_DEFAULT.amount });

  if (reduceMotion) {
    return (
      <svg className={cn("h-px w-full overflow-visible", className)} preserveAspectRatio="none" aria-hidden>
        <line x1="0" y1="0.5" x2="100%" y2="0.5" stroke="var(--accent)" strokeWidth={strokeWidth} />
      </svg>
    );
  }

  if (trigger === "inherit") {
    return (
      <svg className={cn("h-px w-full overflow-visible", className)} preserveAspectRatio="none" aria-hidden>
        <motion.line
          x1="0"
          y1="0.5"
          x2="100%"
          y2="0.5"
          stroke="var(--accent)"
          strokeWidth={strokeWidth}
          variants={{ hidden: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1 } }}
          transition={{ duration: DURATION.slow, delay, ease: EASE_EDITORIAL }}
        />
      </svg>
    );
  }

  const shown = { pathLength: 1, opacity: 1 };
  const hidden = { pathLength: 0, opacity: 0 };

  return (
    <svg ref={ref} className={cn("h-px w-full overflow-visible", className)} preserveAspectRatio="none" aria-hidden>
      <motion.line
        x1="0"
        y1="0.5"
        x2="100%"
        y2="0.5"
        stroke="var(--accent)"
        strokeWidth={strokeWidth}
        initial={hidden}
        animate={trigger === "mount" || inView ? shown : hidden}
        transition={{ duration: DURATION.slow, delay, ease: EASE_EDITORIAL }}
      />
    </svg>
  );
}
