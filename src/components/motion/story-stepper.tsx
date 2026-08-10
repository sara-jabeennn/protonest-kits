"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { EASE_EDITORIAL } from "@/components/motion/constants";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";

export type StoryChapter = {
  title: string;
  description: string;
  /** Pre-rendered JSX, not a component reference — this crosses the server/client boundary. */
  icon: ReactNode;
  visual: ReactNode;
};

const AUTOPLAY_MS = 5000;

/**
 * A compact, clickable three-step "device" panel — the premium-product-storytelling equivalent of
 * a tab set, not a multi-screen scroll-driven pin. An earlier version pinned the visual with
 * `position: sticky` across ~3 screens of scroll (one ~58vh row per chapter); that consistently
 * read as too much empty scroll for the content and was replaced with this fixed-height panel,
 * which bounds the whole section to roughly one viewport regardless of chapter count.
 *
 * Auto-advances once, gently, to hint that the steps are interactive narrative rather than static
 * copy — but permanently stops the moment the visitor clicks a step, so scrolling past it later
 * never yanks the panel back to something they already moved away from ("keep the user in
 * control").
 */
export function StoryStepper({
  chapters,
  className,
  theme = "light",
}: {
  chapters: StoryChapter[];
  className?: string;
  /** Text-color set to use — "light" (dark text) for an ivory/`bg-image-canvas` section, "dark"
   * (light text) for a `bg-background`-family section. Defaults to "light", its only usage today. */
  theme?: "light" | "dark";
}) {
  const [active, setActive] = useState(0);
  const [userDriven, setUserDriven] = useState(false);
  const reduceMotion = useReducedMotion();
  const isLight = theme === "light";
  const textPrimary = isLight ? "text-dark-text-on-light" : "text-foreground";
  const textSecondary = isLight ? "text-dark-text-on-light/65" : "text-muted";
  const textFaint = isLight ? "text-dark-text-on-light/50" : "text-muted-2";
  const rowActiveBg = isLight ? "bg-dark-text-on-light/[0.04]" : "bg-white/[0.04]";
  const rowBorder = isLight ? "border-border-light" : "border-border";

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (reduceMotion || userDriven) return;
    intervalRef.current = setInterval(() => {
      setActive((a) => (a + 1) % chapters.length);
    }, AUTOPLAY_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [reduceMotion, userDriven, chapters.length]);

  const select = (i: number) => {
    setUserDriven(true);
    setActive(i);
  };

  return (
    <div className={className}>
      {/* Desktop: the clickable tabbed panel. Hidden below `lg` — mobile gets its own fully
          stacked rendering below instead, since a fixed-height panel this compact has no spare
          room to also show three chapters' worth of stacked text beside a single active visual. */}
      <div className="hidden lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch lg:gap-14">
        <div className="lg:h-[min(64vh,620px)]">
          <div className="flex h-full flex-col overflow-hidden rounded-[var(--radius-card-lg)] border border-border bg-surface">
            <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5">
              <div className="relative h-5 flex-1 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={reduceMotion ? undefined : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
                    className="absolute inset-0 flex items-center gap-2.5"
                  >
                    <span className="text-accent">{chapters[active].icon}</span>
                    <span className="text-sm font-semibold text-foreground">{chapters[active].title}</span>
                  </motion.div>
                </AnimatePresence>
              </div>
              <span className="shrink-0 text-[11px] font-medium tabular-nums text-muted-2">
                0{active + 1} / 0{chapters.length}
              </span>
            </div>

            <div className="relative flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={reduceMotion ? undefined : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
                  className="absolute inset-0"
                >
                  {chapters[active].visual}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-2">
          {chapters.map((chapter, i) => {
            const isActive = i === active;
            return (
              <button
                key={chapter.title}
                type="button"
                onClick={() => select(i)}
                aria-current={isActive}
                className={cn(
                  "flex items-start gap-4 rounded-[var(--radius-card)] border px-4 py-4 text-left transition-colors duration-300",
                  isActive ? cn(rowBorder, rowActiveBg) : "border-transparent"
                )}
              >
                <span
                  className={cn(
                    "font-display shrink-0 text-3xl transition-colors duration-300",
                    isActive ? "text-accent" : textFaint
                  )}
                >
                  0{i + 1}
                </span>
                <div className="pt-1">
                  <div className="flex items-center gap-2">
                    {chapter.icon}
                    <h3 className={cn("text-lg font-semibold", textPrimary)}>{chapter.title}</h3>
                  </div>
                  <p className={cn("mt-1.5 max-w-sm text-sm leading-relaxed", textSecondary)}>
                    {chapter.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile/tablet: three complete stacked chapters, each pairing its own visual directly with
          its text — no tabs, no fixed panel height, nothing sticky. */}
      <div className="flex flex-col gap-10 lg:hidden">
        {chapters.map((chapter, i) => (
          <div key={chapter.title} className="flex flex-col gap-4">
            <div className="relative h-80 overflow-hidden rounded-[var(--radius-card-lg)] border border-border bg-surface sm:h-[28rem]">
              {chapter.visual}
            </div>
            <div>
              <span className={cn("font-display text-3xl", textFaint)}>0{i + 1}</span>
              <div className="mt-1 flex items-center gap-2">
                {chapter.icon}
                <h3 className={cn("text-lg font-semibold", textPrimary)}>{chapter.title}</h3>
              </div>
              <p className={cn("mt-1.5 max-w-sm text-sm leading-relaxed", textSecondary)}>{chapter.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
