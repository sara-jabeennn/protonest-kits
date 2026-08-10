"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { EASE_EDITORIAL } from "@/components/motion/constants";

const SESSION_KEY = "pnk_intro_seen";
const AUTO_DISMISS_MS = 1500;

/**
 * A brief, once-per-session first-visit intro — not a login/loading screen. Renders nothing
 * until a client-side effect confirms it should show (avoids any server/client hydration
 * mismatch from reading sessionStorage), only ever appears on `/`, and is skipped entirely
 * under prefers-reduced-motion.
 */
export function IntroOverlay() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname !== "/") return;
    if (reduceMotion) return;

    let seen = true;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = true;
    }
    if (seen) return;

    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* private browsing / storage disabled — intro just won't persist across reloads */
    }

    // The 60ms delay isn't just to defer the setState call out of the effect body (satisfying
    // the lint rule) — it's a deliberate safety margin. `useReducedMotion` is hydration-safe by
    // starting at `false` and correcting itself via its own deferred effect; if this effect acted
    // on that value at 0ms, it could win the race and show the intro before the real (`true`)
    // value has propagated down and cancelled it via the dependency-array re-run below. 60ms is
    // comfortably longer than a React re-render + effect-cleanup cycle, so a genuine
    // reduced-motion device reliably cancels this before it ever becomes visible.
    const showTimer = setTimeout(() => setVisible(true), 60);
    const hideTimer = setTimeout(() => setVisible(false), 60 + AUTO_DISMISS_MS);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [pathname, reduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-background"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
        >
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: EASE_EDITORIAL }}
            className="font-display text-4xl text-foreground sm:text-5xl"
          >
            ProtoNest
          </motion.p>

          <motion.div
            className="h-px w-40 bg-accent"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease: EASE_EDITORIAL }}
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.55 }}
            className="text-[11px] font-medium uppercase tracking-[0.3em] text-muted"
          >
            Build / Test / Understand
          </motion.p>

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute bottom-8 text-xs font-medium uppercase tracking-[0.16em] text-muted-2 transition-colors hover:text-foreground"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
