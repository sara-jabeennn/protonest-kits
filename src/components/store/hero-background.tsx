export function HeroBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 60% at 20% 15%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 60%), radial-gradient(50% 50% at 85% 10%, color-mix(in srgb, var(--cyan) 16%, transparent), transparent 60%)",
        }}
      />
      <div className="circuit-bg absolute inset-0 opacity-60" />
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.35]"
        viewBox="0 0 1600 700"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <path d="M 120 620 L 320 620 L 320 480 L 520 480 L 520 560 L 720 560" stroke="var(--accent)" strokeWidth="1.5" />
        <path d="M 1480 100 L 1300 100 L 1300 240 L 1120 240 L 1120 160 L 960 160" stroke="var(--cyan)" strokeWidth="1.5" />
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
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{ background: "linear-gradient(to bottom, transparent, var(--background))" }}
      />
    </div>
  );
}
