// Icons of the read-aloud player. All draw with currentColor.

type IconProps = { className?: string };

// Sound bars, after /CorpIcon/lecture.svg. When `animated`, each bar
// bounces on its own rhythm (globals.css, `.player-bars`).
export function BarsIcon({
  animated = false,
  className = "",
}: IconProps & { animated?: boolean }) {
  const bars = [
    { x: 3, h: 6 },
    { x: 7.5, h: 12 },
    { x: 12, h: 18 },
    { x: 16.5, h: 12 },
    { x: 21, h: 6 },
  ];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      data-animated={animated}
      className={`player-bars ${className}`}
    >
      {bars.map((b) => (
        <rect
          key={b.x}
          x={b.x - 1.1}
          y={12 - b.h / 2}
          width="2.2"
          height={b.h}
          rx="1.1"
        />
      ))}
    </svg>
  );
}

export function PlayIcon({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M8 5.6v12.8a1.3 1.3 0 0 0 1.98 1.1l10.24-6.4a1.3 1.3 0 0 0 0-2.2L9.98 4.5A1.3 1.3 0 0 0 8 5.6Z" />
    </svg>
  );
}

export function PauseIcon({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <rect x="6" y="4.5" width="4" height="15" rx="1.5" />
      <rect x="14" y="4.5" width="4" height="15" rx="1.5" />
    </svg>
  );
}

// Skip: a bar against an outlined triangle pointing away from it.
export function SkipIcon({
  direction,
  className = "",
}: IconProps & { direction: "previous" | "next" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      style={direction === "next" ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M5 5v14" />
      <path d="M18.5 7.1v9.8a1 1 0 0 1-1.55.83l-7.1-4.9a1 1 0 0 1 0-1.66l7.1-4.9a1 1 0 0 1 1.55.83Z" />
    </svg>
  );
}
