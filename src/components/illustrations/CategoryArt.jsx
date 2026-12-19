/**
 * Original category illustrations for Fixure.
 * Flat, bold shapes with deep navy outlines using the brand palette.
 * Each service gets its own object-led scene rather than a generic icon.
 */

const NAVY = "#172B3A";
const TEAL = "#1D9A8A";
const TEAL_SOFT = "#E5F4F0";
const ORANGE = "#F29A57";
const IVORY = "#F8F7F2";
const WHITE = "#FFFFFF";

function PlumbingArt() {
  return (
    <g>
      {/* pipe run */}
      <path d="M24 104h58a14 14 0 0 0 14-14V62" fill="none" stroke={NAVY} strokeWidth="14" strokeLinecap="round" />
      <path d="M24 104h58a14 14 0 0 0 14-14V62" fill="none" stroke={TEAL} strokeWidth="8" strokeLinecap="round" />
      <rect x="84" y="42" width="20" height="16" rx="5" fill={ORANGE} stroke={NAVY} strokeWidth="4" />
      <rect x="20" y="94" width="16" height="20" rx="5" fill={ORANGE} stroke={NAVY} strokeWidth="4" />
      {/* wrench */}
      <g transform="rotate(35 148 78)">
        <rect x="138" y="56" width="14" height="70" rx="7" fill={WHITE} stroke={NAVY} strokeWidth="4" />
        <path d="M138 60a14 14 0 0 1 14-14v0a14 14 0 0 1 0 28" fill={WHITE} stroke={NAVY} strokeWidth="4" />
        <circle cx="145" cy="59" r="5" fill={TEAL_SOFT} stroke={NAVY} strokeWidth="3" />
      </g>
      {/* droplets */}
      <path d="M172 30c5 7 9 11 9 16a9 9 0 0 1-18 0c0-5 4-9 9-16z" fill={TEAL} stroke={NAVY} strokeWidth="3" />
      <path d="M46 36c4 5 7 9 7 12a7 7 0 0 1-14 0c0-3 3-7 7-12z" fill={ORANGE} stroke={NAVY} strokeWidth="3" />
      <path d="M66 22c3 4 5 7 5 9a5 5 0 0 1-10 0c0-2 2-5 5-9z" fill={TEAL} stroke={NAVY} strokeWidth="3" />
    </g>
  );
}

function ElectricalArt() {
  return (
    <g>
      {/* bulb */}
      <path d="M110 34a40 40 0 0 0-24 72c5 4 8 8 8 14h32c0-6 3-10 8-14a40 40 0 0 0-24-72z" fill={ORANGE} stroke={NAVY} strokeWidth="5" />
      <path d="M92 122h36M95 134h30M100 146h20" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
      <path d="M102 74l10-14v14h10l-14 20 3-16h-9z" fill={IVORY} stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      {/* rays */}
      <path d="M110 18V6M60 34L50 24M160 34l10-10M42 86H30M178 86h12" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
      <circle cx="52" cy="112" r="8" fill={TEAL} stroke={NAVY} strokeWidth="4" />
      <circle cx="172" cy="118" r="6" fill={TEAL} stroke={NAVY} strokeWidth="3" />
      {/* plug */}
      <path d="M46 60c0-6 4-10 10-10s10 4 10 10v12" fill="none" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
      <rect x="40" y="70" width="32" height="22" rx="8" fill={WHITE} stroke={NAVY} strokeWidth="4" />
      <path d="M50 76v6M62 76v6" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function AcArt() {
  return (
    <g>
      {/* wall unit */}
      <rect x="40" y="34" width="140" height="58" rx="16" fill={WHITE} stroke={NAVY} strokeWidth="5" />
      <rect x="54" y="84" width="112" height="12" rx="5" fill={TEAL_SOFT} stroke={NAVY} strokeWidth="4" />
      <circle cx="148" cy="58" r="8" fill={ORANGE} stroke={NAVY} strokeWidth="4" />
      <path d="M66 58h56M66 68h38" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
      {/* airflow */}
      <path d="M64 110c-4 10 4 14 0 24M96 108c-5 12 5 18 0 32M128 110c-4 10 4 14 0 24M160 108c-5 12 5 18 0 32" fill="none" stroke={TEAL} strokeWidth="5" strokeLinecap="round" />
      {/* snowflakes */}
      <g stroke={NAVY} strokeWidth="3" strokeLinecap="round">
        <path d="M182 34v14M176 38l12 6M188 38l-12 6" />
        <path d="M32 122v12M27 125l10 6M37 125l-10 6" />
      </g>
      <circle cx="182" cy="118" r="10" fill={TEAL_SOFT} stroke={NAVY} strokeWidth="4" />
    </g>
  );
}

function PaintingArt() {
  return (
    <g>
      {/* paint tray */}
      <path d="M38 112h100l-10 28H48z" fill={TEAL_SOFT} stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
      <path d="M48 122h80" stroke={TEAL} strokeWidth="6" strokeLinecap="round" />
      {/* roller */}
      <rect x="60" y="38" width="84" height="34" rx="17" fill={ORANGE} stroke={NAVY} strokeWidth="5" />
      <path d="M144 55h20a8 8 0 0 1 8 8v18" fill="none" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />
      <rect x="162" y="80" width="20" height="42" rx="9" fill={WHITE} stroke={NAVY} strokeWidth="5" transform="rotate(12 172 101)" />
      {/* paint stroke */}
      <path d="M38 34c22-14 42-14 64 0" fill="none" stroke={TEAL} strokeWidth="8" strokeLinecap="round" />
      {/* drips */}
      <path d="M76 126v10a4 4 0 0 1-8 0v-10" fill={ORANGE} stroke={NAVY} strokeWidth="3" />
      <path d="M112 126v14a4 4 0 0 1-8 0v-14" fill={TEAL} stroke={NAVY} strokeWidth="3" />
      <circle cx="188" cy="44" r="9" fill={TEAL} stroke={NAVY} strokeWidth="4" />
    </g>
  );
}

function CarpentryArt() {
  return (
    <g>
      {/* wood plank */}
      <rect x="28" y="102" width="164" height="34" rx="10" fill={ORANGE} stroke={NAVY} strokeWidth="5" />
      <path d="M48 112c16 6 28 6 44 0M108 122c14 6 26 6 40 0" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      {/* hammer */}
      <g transform="rotate(-28 112 78)">
        <rect x="104" y="54" width="16" height="76" rx="8" fill={IVORY} stroke={NAVY} strokeWidth="5" />
        <rect x="78" y="34" width="68" height="28" rx="9" fill={TEAL} stroke={NAVY} strokeWidth="5" />
        <path d="M90 34v28" stroke={NAVY} strokeWidth="4" />
      </g>
      {/* nail */}
      <path d="M168 70h22M179 62v40" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />
      {/* sawdust dots */}
      <circle cx="44" cy="66" r="5" fill={ORANGE} stroke={NAVY} strokeWidth="3" />
      <circle cx="62" cy="48" r="4" fill={TEAL} stroke={NAVY} strokeWidth="3" />
      <circle cx="186" cy="116" r="4" fill={TEAL} stroke={NAVY} strokeWidth="3" />
    </g>
  );
}

function CleaningArt() {
  return (
    <g>
      {/* bucket */}
      <path d="M46 82h72l-10 58H56z" fill={TEAL} stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
      <path d="M46 82c12-26 60-26 72 0" fill="none" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
      <path d="M54 96h56" stroke={TEAL_SOFT} strokeWidth="6" strokeLinecap="round" />
      {/* mop handle */}
      <path d="M150 34l-22 108" stroke={NAVY} strokeWidth="8" strokeLinecap="round" />
      <path d="M150 34l-22 108" stroke={ORANGE} strokeWidth="4" strokeLinecap="round" />
      <path d="M118 138c-10 4-24 4-34 0l6-12h22z" fill={IVORY} stroke={NAVY} strokeWidth="4" strokeLinejoin="round" />
      {/* bubbles */}
      <circle cx="164" cy="66" r="12" fill={WHITE} stroke={NAVY} strokeWidth="4" />
      <circle cx="184" cy="88" r="8" fill={TEAL_SOFT} stroke={NAVY} strokeWidth="3" />
      <circle cx="140" cy="58" r="6" fill={ORANGE} stroke={NAVY} strokeWidth="3" />
      <circle cx="36" cy="56" r="10" fill={ORANGE} stroke={NAVY} strokeWidth="4" />
      <circle cx="152" cy="122" r="6" fill={TEAL} stroke={NAVY} strokeWidth="3" />
      {/* sparkle */}
      <path d="M190 36l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={TEAL} stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  );
}

function MechanicsArt() {
  return (
    <g>
      {/* gear */}
      <g transform="translate(74 72)">
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x="-5" y="-46" width="10" height="16" rx="3" fill={NAVY} transform={`rotate(${i * 45})`} />
        ))}
        <circle r="36" fill={TEAL} stroke={NAVY} strokeWidth="5" />
        <circle r="15" fill={IVORY} stroke={NAVY} strokeWidth="5" />
      </g>
      {/* wrench */}
      <g transform="rotate(38 158 90)">
        <rect x="150" y="74" width="16" height="68" rx="8" fill={ORANGE} stroke={NAVY} strokeWidth="5" />
        <path d="M150 76a16 16 0 0 1 16-16v0a16 16 0 0 1 0 32" fill={ORANGE} stroke={NAVY} strokeWidth="5" />
        <circle cx="158" cy="76" r="6" fill={IVORY} stroke={NAVY} strokeWidth="3" />
      </g>
      {/* wheel hint */}
      <circle cx="182" cy="132" r="18" fill={NAVY} />
      <circle cx="182" cy="132" r="7" fill={IVORY} />
      <circle cx="38" cy="122" r="9" fill={TEAL_SOFT} stroke={NAVY} strokeWidth="4" />
    </g>
  );
}

const ART_BY_SLUG = {
  plumbing: PlumbingArt,
  electrical: ElectricalArt,
  "ac-repairs": AcArt,
  painting: PaintingArt,
  carpentry: CarpentryArt,
  cleaning: CleaningArt,
  mechanics: MechanicsArt,
};

export default function CategoryArt({ slug, className = "" }) {
  const Art = ART_BY_SLUG[slug] || PlumbingArt;
  return (
    <svg
      viewBox="0 0 220 160"
      className={className}
      role="img"
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <Art />
    </svg>
  );
}
