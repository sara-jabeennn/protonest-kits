import type { SVGProps } from "react";

export type CategoryTheme = {
  accent: string;
  accentSoft: string;
  Icon: (props: SVGProps<SVGSVGElement>) => React.ReactElement;
};

function ChipIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-40 -40 80 80" fill="none" {...props}>
      <rect x="-22" y="-22" width="44" height="44" rx="6" stroke="currentColor" strokeWidth="2.5" />
      <rect x="-10" y="-10" width="20" height="20" rx="3" fill="currentColor" fillOpacity="0.9" />
      {[-16, -5.5, 5.5, 16].map((p) => (
        <g key={p}>
          <line x1={p} y1="-22" x2={p} y2="-30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <line x1={p} y1="22" x2={p} y2="30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

function RoboticsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-40 -40 80 80" fill="none" {...props}>
      <circle cx="0" cy="-2" r="18" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="-7" cy="-5" r="2.6" fill="currentColor" />
      <circle cx="7" cy="-5" r="2.6" fill="currentColor" />
      <path d="M -8 6 Q 0 13 8 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="0" y1="-20" x2="0" y2="-28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="0" cy="-31" r="3" fill="currentColor" />
      <rect x="-20" y="16" width="40" height="7" rx="3.5" fill="currentColor" fillOpacity="0.9" />
    </svg>
  );
}

function WifiIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-40 -40 80 80" fill="none" {...props}>
      <path d="M -26 -6 A 36 36 0 0 1 26 -6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M -16 6 A 22 22 0 0 1 16 6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M -7 16 A 10 10 0 0 1 7 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="0" cy="24" r="3.6" fill="currentColor" />
    </svg>
  );
}

function BoardIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-40 -40 80 80" fill="none" {...props}>
      <rect x="-24" y="-17" width="48" height="34" rx="6" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="-11" cy="-1" r="5" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="8" cy="-1" r="8" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.8" />
      {[-18, -6, 6, 18].map((p) => (
        <line key={p} x1={p} y1="17" x2={p} y2="25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      ))}
    </svg>
  );
}

function WaveformIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-40 -40 80 80" fill="none" {...props}>
      <path
        d="M -28 0 L -16 0 L -9 -17 L 3 17 L 8 -8 L 14 0 L 28 0"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Categories are differentiated by icon shape only, not by color — the palette has exactly one
 * interactive/accent hue (safety-orange). All entries deliberately share the same accent.
 */
const ACCENT = "#FF5A36";
const ACCENT_SOFT = "rgba(255,90,54,0.14)";

export const CATEGORY_THEME: Record<string, CategoryTheme> = {
  arduino: { accent: ACCENT, accentSoft: ACCENT_SOFT, Icon: ChipIcon },
  robotics: { accent: ACCENT, accentSoft: ACCENT_SOFT, Icon: RoboticsIcon },
  iot: { accent: ACCENT, accentSoft: ACCENT_SOFT, Icon: WifiIcon },
  "raspberry-pi": { accent: ACCENT, accentSoft: ACCENT_SOFT, Icon: BoardIcon },
  "sensors-automation": { accent: ACCENT, accentSoft: ACCENT_SOFT, Icon: WaveformIcon },
};

export const DEFAULT_CATEGORY_THEME: CategoryTheme = CATEGORY_THEME.arduino;

export function getCategoryTheme(slug: string): CategoryTheme {
  return CATEGORY_THEME[slug] ?? DEFAULT_CATEGORY_THEME;
}
