import { StarField } from "@/components/motion/star-field";

/**
 * The hero's atmosphere: a faint technical circuit texture (kept very quiet — one dominant
 * atmosphere per section) beneath a restrained, slow-moving star/data field. The two never
 * compete at equal intensity.
 */
export function HeroBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="circuit-bg absolute inset-0 opacity-[0.18]" />

      <svg
        className="absolute inset-0 h-full w-full opacity-[0.12]"
        viewBox="0 0 1600 700"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <path d="M 120 620 L 320 620 L 320 480 L 520 480 L 520 560 L 720 560" stroke="var(--accent)" strokeWidth="1.5" />
        <path d="M 1480 100 L 1300 100 L 1300 240 L 1120 240 L 1120 160 L 960 160" stroke="var(--accent)" strokeWidth="1.5" />
        <path d="M 60 200 L 200 200 L 200 320" stroke="var(--accent)" strokeWidth="1.5" />
        {[
          [520, 480],
          [520, 560],
          [1120, 240],
          [1120, 160],
          [200, 320],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="var(--accent)" />
        ))}
      </svg>

      <StarField className="opacity-70" />

      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{ background: "linear-gradient(to bottom, transparent, var(--background))" }}
      />
    </div>
  );
}
