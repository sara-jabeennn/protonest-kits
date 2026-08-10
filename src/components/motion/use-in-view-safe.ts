"use client";

import { useEffect, useState, type RefObject } from "react";
import { useInView } from "motion/react";

/**
 * Wraps `useInView` with a bounded-time fallback: if the IntersectionObserver-based check hasn't
 * resolved to `true` within `fallbackMs` of mounting, this reveals anyway. Motion's `useInView`
 * was found to occasionally never fire for some below-the-fold elements on this homepage even
 * after real scrolling and multi-second waits (root cause not fully isolated — possibly related
 * to the sheer number of simultaneous observers on a long, animation-heavy page). Given the
 * brief's explicit, repeated requirement that no section may stay permanently blank, a bounded
 * fallback is the correct defensive choice: worst case, content that would have revealed on
 * scroll instead appears a little early (fine — see MaskReveal's "mount" mode, which does this
 * intentionally for above-the-fold content) — never permanently missing.
 */
export function useInViewSafe(
  ref: RefObject<Element | null>,
  options: { once?: boolean; amount?: number },
  fallbackMs = 1200
): boolean {
  const inView = useInView(ref, options);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (inView) return;
    const timer = setTimeout(() => setFallback(true), fallbackMs);
    return () => clearTimeout(timer);
  }, [inView, fallbackMs]);

  return inView || fallback;
}
