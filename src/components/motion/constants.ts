/** Shared motion constants — the whole cinematic system should draw from these, not
 * one-off hard-coded easing curves or durations scattered across components. */

/** The one easing curve used for every editorial reveal in the app. */
export const EASE_EDITORIAL: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const DURATION = {
  fast: 0.35,
  base: 0.6,
  slow: 1.1,
} as const;

/** Default `whileInView` viewport settings — trigger a bit before center, never re-fire. */
export const VIEWPORT_DEFAULT = { once: true, amount: 0.2 } as const;
export const VIEWPORT_EARLY = { once: true, amount: 0.1 } as const;
