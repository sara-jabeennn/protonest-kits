"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { EASE_EDITORIAL } from "@/components/motion/constants";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";

export function NavbarReveal({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}
