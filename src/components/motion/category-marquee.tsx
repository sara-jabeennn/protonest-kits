const ITEMS = ["ARDUINO", "ROBOTICS", "IOT", "AUTOMATION", "SENSORS", "RASPBERRY PI"];

function Track() {
  return (
    <div className="flex shrink-0 items-center" aria-hidden>
      {ITEMS.map((item) => (
        <span key={item} className="flex items-center">
          <span className="font-display px-6 text-2xl text-muted transition-colors duration-300 hover:text-foreground sm:px-8 sm:text-3xl">
            {item}
          </span>
          <span className="text-2xl font-light text-accent sm:text-3xl">/</span>
        </span>
      ))}
    </div>
  );
}

/**
 * Slow, continuous horizontal ticker built with a plain CSS keyframe animation (robust,
 * no layout thrash, pauses cleanly on hover). The global prefers-reduced-motion override in
 * globals.css collapses the animation duration to ~0 automatically for reduced-motion users.
 */
export function CategoryMarquee() {
  return (
    <div className="marquee-mask overflow-hidden border-y border-border py-5">
      <div className="marquee-track flex w-max hover:[animation-play-state:paused]">
        <Track />
        <Track />
      </div>
    </div>
  );
}
