"use client";

import { motion, type Variants } from "motion/react";
import { useRef, type ReactNode } from "react";
import { EASE_EDITORIAL, VIEWPORT_DEFAULT } from "@/components/motion/constants";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { useInViewSafe } from "@/components/motion/use-in-view-safe";

export { EASE_EDITORIAL };

/**
 * Fades + lifts a section into view once, the first time it enters the viewport.
 * Respects prefers-reduced-motion by rendering with no animation at all.
 *
 * Uses `useInView` (an explicit ref + IntersectionObserver hook) plus `animate`, not the
 * declarative `whileInView` prop — `whileInView` was empirically found to get stuck permanently
 * in its hidden state for some below-the-fold elements in this app (confirmed via computed-style
 * inspection on the homepage's final-CTA image). `useInView` is proven reliable here instead.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 20,
  amount = VIEWPORT_DEFAULT.amount,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number;
  as?: "div" | "aside" | "section";
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInViewSafe(ref, { once: true, amount });
  const Tag = motion[as];

  if (reduceMotion) {
    const StaticTag = as;
    return <StaticTag className={className}>{children}</StaticTag>;
  }

  return (
    <Tag
      ref={ref as React.RefObject<null>}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.6, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </Tag>
  );
}

const groupVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_EDITORIAL } },
};

/** Wraps a list of children (e.g. product cards) so they stagger into view once, together. */
export function RevealGroup({
  children,
  className,
  amount = 0.15,
}: {
  children: ReactNode;
  className?: string;
  amount?: number;
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInViewSafe(ref, { once: true, amount });

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={groupVariants}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div className={className} variants={itemVariants}>
      {children}
    </motion.div>
  );
}
