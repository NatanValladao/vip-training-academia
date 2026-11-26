export interface BrandMonogramProps {
  vFill?: string;
  tFill?: string;
  showRing?: boolean;
  className?: string;
}

export function BrandMonogram({
  vFill = "currentColor",
  tFill = "currentColor",
  showRing = false,
  className = "h-7 w-7 shrink-0",
}: BrandMonogramProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      {showRing && (
        <circle
          cx="24"
          cy="24"
          r="22"
          stroke={tFill}
          strokeWidth="1.75"
          strokeOpacity="0.85"
        />
      )}
      <path
        d="M10 14H18.5L24 31.5L29.5 14H38L27.2 38H20.8L10 14Z"
        fill={vFill}
      />
      <path d="M16 11H32V15H26.4V25H21.6V15H16V11Z" fill={tFill} />
    </svg>
  );
}

export interface BrandMarkProps {
  variant?: "brand" | "monochrome";
  showMonogram?: boolean;
  className?: string;
}

// Swap this SVG for the client's official vector asset once delivered.
export function BrandMark({
  variant = "brand",
  showMonogram = false,
  className = "",
}: BrandMarkProps) {
  const vipColor =
    variant === "monochrome" ? "var(--ink-primary)" : "var(--accent-crimson)";
  const primaryColor = "var(--ink-primary)";

  return (
    <span
      data-testid="brand-mark"
      data-variant={variant}
      className={`inline-flex items-center gap-2 select-none ${className}`}
    >
      {showMonogram && (
        <BrandMonogram
          showRing
          vFill={vipColor}
          tFill={primaryColor}
          className="h-7 w-7 shrink-0"
        />
      )}
      <span className="inline-flex items-baseline gap-1 font-display text-[1.45rem] font-black leading-none tracking-[0.02em]">
        <span className="italic" style={{ color: vipColor }}>
          VIP
        </span>
        <span style={{ color: primaryColor }}>TRAINING</span>
      </span>
    </span>
  );
}
