"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import type { ReactNode } from "react";
import { EASE_EDITORIAL } from "@/components/motion/constants";

/**
 * Used from `src/app/(store)/template.tsx`. Next.js remounts `template.tsx` on every navigation
 * within the App Router, so a plain mount-in animation here is a real per-route enter transition
 * without needing `AnimatePresence` exit choreography across server-rendered routes — the safer
 * option, since it can't interfere with back/forward navigation or scroll restoration.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}
