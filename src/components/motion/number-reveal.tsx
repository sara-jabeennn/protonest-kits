"use client";

import { useEffect, useRef } from "react";
import { useMotionValue, useSpring } from "motion/react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { useInViewSafe } from "@/components/motion/use-in-view-safe";

/**
 * Animates a real integer counting up from 0 the first time it scrolls into view. Never invents
 * a value — the caller always passes a genuine, queried number.
 */
export function NumberReveal({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInViewSafe(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { damping: 24, stiffness: 90 });

  useEffect(() => {
    if (inView) motionValue.set(value);
  }, [inView, value, motionValue]);

  useEffect(() => {
    if (reduceMotion || !ref.current) return;
    return spring.on("change", (latest) => {
      if (ref.current) ref.current.textContent = `${Math.round(latest)}${suffix}`;
    });
  }, [spring, suffix, reduceMotion]);

  return (
    <span ref={ref}>
      {reduceMotion ? `${value}${suffix}` : `0${suffix}`}
    </span>
  );
}
