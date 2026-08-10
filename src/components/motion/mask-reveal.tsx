"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { useInViewSafe } from "@/components/motion/use-in-view-safe";
import type { ReactNode } from "react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { DURATION, EASE_EDITORIAL, VIEWPORT_EARLY } from "@/components/motion/constants";

type MaskDirection = "up" | "down" | "left" | "right";

const INSET_BY_DIRECTION: Record<MaskDirection, string> = {
  up: "inset(0% 0% 100% 0% round var(--mask-radius, 0px))",
  down: "inset(100% 0% 0% 0% round var(--mask-radius, 0px))",
  left: "inset(0% 100% 0% 0% round var(--mask-radius, 0px))",
  right: "inset(0% 0% 0% 100% round var(--mask-radius, 0px))",
};

const OPEN_INSET = "inset(0% 0% 0% 0% round var(--mask-radius, 0px))";

/**
 * Reveals its children (almost always an image stage) through a clip-path mask rather than a
 * plain fade, with a small settling scale. Animates `clipPath` and `scale` together on a single
 * `motion.div`.
 *
 * Three trigger modes:
 * - "mount" animates unconditionally on mount — required for content guaranteed visible at
 *   first paint (the hero product stage, a product page's primary gallery image), since a
 *   viewport-gated animation on already-visible content is fragile.
 * - "viewport" (default) uses `useInView` (an explicit ref + IntersectionObserver hook) plus
 *   `animate`, not the declarative `whileInView` prop — `whileInView` was empirically found to
 *   get stuck permanently in its hidden state for elements below the fold in this app (confirmed
 *   with the final-CTA image via computed-style inspection: clipPath/scale never left their
 *   initial values even after real scrolling and multi-second waits). `useInView` is already
 *   proven reliable here (NumberReveal's count-ups use it correctly), so this mode is standardised
 *   on it instead.
 * - "inherit" renders no observer of its own at all and instead relies on Framer Motion's variant
 *   propagation from an ancestor's `whileInView` (exactly how RevealItem already inherits from
 *   RevealGroup). Use this whenever MaskReveal sits inside a Reveal/RevealGroup/RevealItem.
 */
export function MaskReveal({
  children,
  className,
  direction = "up",
  delay = 0,
  duration = DURATION.slow,
  scaleFrom = 1.06,
  once = true,
  trigger = "viewport",
}: {
  children: ReactNode;
  className?: string;
  direction?: MaskDirection;
  delay?: number;
  duration?: number;
  scaleFrom?: number;
  once?: boolean;
  trigger?: "viewport" | "mount" | "inherit";
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInViewSafe(ref, { once, amount: VIEWPORT_EARLY.amount });

  if (reduceMotion) {
    return <div className={cn("relative overflow-hidden", className)}>{children}</div>;
  }

  const hidden = { clipPath: INSET_BY_DIRECTION[direction], scale: scaleFrom };
  const shown = { clipPath: OPEN_INSET, scale: 1 };
  const transition = { duration, delay, ease: EASE_EDITORIAL };

  if (trigger === "inherit") {
    return (
      <motion.div
        className={cn("relative overflow-hidden", className)}
        variants={{ hidden, show: shown }}
        transition={transition}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={cn("relative overflow-hidden", className)}
      initial={hidden}
      animate={trigger === "mount" || inView ? shown : hidden}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}
