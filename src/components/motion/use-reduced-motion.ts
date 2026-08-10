"use client";

import { useLayoutEffect, useState } from "react";

/**
 * Hydration-safe replacement for `motion/react`'s own `useReducedMotion`. The library version
 * reads `window.matchMedia` synchronously during render, so on a device that actually has
 * reduced motion enabled it returns `false` during SSR (no `window`) but `true` on the client's
 * very first render — a real hydration mismatch whenever server and client branch to different
 * markup based on it.
 *
 * This resolves to `false` for the server render and the client's first hydration pass (matching
 * SSR exactly, no mismatch), then corrects itself in `useLayoutEffect` — which runs synchronously
 * after the DOM commits but BEFORE the browser paints. That timing matters: an earlier version
 * used a plain `useEffect`, which runs *after* paint, so on a genuinely reduced-motion device the
 * first frame(s) rendered with the wrong (`false`) value and any in-flight animation reading it
 * (e.g. the hero's staggered entrance) got its `animate` prop yanked to `undefined` mid-flight,
 * freezing elements at a half-animated, partially-transparent state instead of resetting to fully
 * visible — visible as washed-out hero text under reduced motion. `useLayoutEffect` corrects the
 * value before the first paint, so the user never sees the wrong frame at all.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- deliberate, must run before paint; see doc comment above
    setReduced(query.matches);
    const handleChange = () => setReduced(query.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  return reduced;
}
