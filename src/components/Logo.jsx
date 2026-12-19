import Link from "next/link";

/**
 * Fixure mark: an F monogram whose middle arm ends in a hex nut —
 * a quiet nod to tools, sockets and precision work.
 */
export function FixureMark({ variant = "dark", className = "h-9 w-9" }) {
  const isLight = variant === "light";
  const tile = isLight ? "#F8F7F2" : "#172B3A";
  const letter = isLight ? "#172B3A" : "#F8F7F2";

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="48" height="48" rx="12" fill={tile} />
      <path d="M12.5 11H17V37H12.5V11Z" fill={letter} />
      <path d="M12.5 11H35V15.5H12.5V11Z" fill={letter} />
      <path d="M12.5 20.5H26V25H12.5V20.5Z" fill={letter} />
      <path d="M39 23L35.25 29.5H27.75L24 23L27.75 16.5H35.25L39 23Z" fill="#1D9A8A" />
      <circle cx="31.5" cy="23" r="3" fill={tile} />
    </svg>
  );
}

export default function FixureLogo({ variant = "dark", className = "" }) {
  return (
    <Link
      href="/"
      aria-label="Fixure — home"
      className={`inline-flex items-center gap-2.5 rounded-lg ${className}`}
    >
      <FixureMark variant={variant} className="h-9 w-9" />
      <span
        className={`font-display text-[1.55rem] font-extrabold leading-none tracking-[-0.04em] ${
          variant === "light" ? "text-ivory" : "text-navy"
        }`}
      >
        Fixure
      </span>
    </Link>
  );
}
