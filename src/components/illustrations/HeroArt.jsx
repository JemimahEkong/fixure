/**
 * Original Fixure hero illustration — a friendly artisan at work in a
 * home-service setting. Flat shapes, deep navy outlines and brand colours.
 * Ambient motion classes are defined in globals.css and disabled under
 * prefers-reduced-motion.
 */

const NAVY = "#172B3A";
const TEAL = "#1D9A8A";
const TEAL_DARK = "#157A6E";
const TEAL_SOFT = "#E5F4F0";
const ORANGE = "#F29A57";
const ORANGE_DARK = "#DD7F3A";
const IVORY = "#F8F7F2";
const SKIN = "#E8B48C";
const SKIN_SHADOW = "#D69B72";
const WHITE = "#FFFFFF";

export default function HeroArt({ className = "" }) {
  return (
    <svg
      viewBox="0 0 560 540"
      className={className}
      role="img"
      aria-label="Illustration of a skilled Fixure artisan holding a wrench beside a toolbox"
      fill="none"
    >
      {/* Backdrop panel */}
      <rect x="58" y="46" width="444" height="452" rx="60" fill={TEAL_SOFT} stroke={NAVY} strokeWidth="6" />
      <circle cx="452" cy="118" r="52" fill={ORANGE} stroke={NAVY} strokeWidth="6" />
      <circle cx="110" cy="432" r="30" fill={TEAL} stroke={NAVY} strokeWidth="6" />

      {/* Home backdrop: window */}
      <g>
        <rect x="320" y="138" width="136" height="140" rx="18" fill={IVORY} stroke={NAVY} strokeWidth="6" />
        <path d="M388 138v140M320 208h136" stroke={NAVY} strokeWidth="5" />
        <rect x="344" y="158" width="32" height="32" rx="6" fill={TEAL_SOFT} />
        <rect x="404" y="158" width="32" height="32" rx="6" fill={ORANGE} opacity="0.7" />
      </g>

      {/* Floor line */}
      <path d="M96 462h368" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />

      {/* Floating tools / ambient */}
      <g className="anim-float">
        <g transform="translate(96 112)">
          <circle r="34" fill={WHITE} stroke={NAVY} strokeWidth="5" />
          <g transform="rotate(20)">
            <rect x="-7" y="-22" width="14" height="38" rx="5" fill={TEAL} stroke={NAVY} strokeWidth="4" />
            <rect x="-14" y="-26" width="28" height="14" rx="5" fill={ORANGE} stroke={NAVY} strokeWidth="4" />
          </g>
        </g>
      </g>

      <g className="anim-float-delay">
        <g transform="translate(474 344)" className="anim-spin-slow">
          <circle r="20" fill={TEAL} stroke={NAVY} strokeWidth="5" />
          <circle r="7" fill={IVORY} stroke={NAVY} strokeWidth="4" />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x="-4" y="-30" width="8" height="12" rx="2" fill={NAVY} transform={`rotate(${i * 60})`} />
          ))}
        </g>
      </g>

      {/* Plant */}
      <g>
        <path d="M136 462c-2-32 0-58 8-82" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
        <path d="M144 396c-22-6-34-22-34-42 24 2 38 18 42 40z" fill={TEAL} stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
        <path d="M146 384c16-10 24-28 20-46-20 8-30 26-28 46z" fill={TEAL_SOFT} stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
        <path d="M122 462h48l-8-28h-32z" fill={ORANGE} stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
      </g>

      {/* Artisan body */}
      <g>
        {/* legs */}
        <rect x="214" y="386" width="40" height="76" rx="16" fill={NAVY} />
        <rect x="268" y="386" width="40" height="76" rx="16" fill={NAVY} />
        <rect x="206" y="438" width="54" height="28" rx="12" fill={ORANGE} stroke={NAVY} strokeWidth="5" />
        <rect x="262" y="438" width="54" height="28" rx="12" fill={ORANGE} stroke={NAVY} strokeWidth="5" />

        {/* torso/overalls */}
        <rect x="198" y="248" width="126" height="152" rx="42" fill={TEAL} stroke={NAVY} strokeWidth="6" />
        <path d="M232 250v74h58v-74" fill={TEAL_DARK} stroke={NAVY} strokeWidth="5" />
        <rect x="242" y="288" width="38" height="30" rx="8" fill={TEAL_SOFT} stroke={NAVY} strokeWidth="5" />
        {/* pocket tools */}
        <path d="M252 318v-14M262 318v-18M272 318v-12" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />

        {/* left arm down */}
        <path d="M206 292c-22 12-34 32-32 58" stroke={NAVY} strokeWidth="30" strokeLinecap="round" />
        <path d="M206 292c-22 12-34 32-32 58" stroke={SKIN} strokeWidth="20" strokeLinecap="round" />
        <circle cx="176" cy="356" r="15" fill={SKIN} stroke={NAVY} strokeWidth="5" />

        {/* right arm raised holding wrench */}
        <path d="M318 286c28-6 44-26 46-54" stroke={NAVY} strokeWidth="30" strokeLinecap="round" />
        <path d="M318 286c28-6 44-26 46-54" stroke={SKIN} strokeWidth="20" strokeLinecap="round" />
        <circle cx="366" cy="226" r="16" fill={SKIN} stroke={NAVY} strokeWidth="5" />
        {/* wrench in hand */}
        <g transform="rotate(22 366 226)">
          <rect x="358" y="150" width="16" height="86" rx="8" fill={ORANGE} stroke={NAVY} strokeWidth="5" />
          <path d="M350 152a20 20 0 0 1 32 0l-6 22h-20z" fill={ORANGE} stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
          <circle cx="366" cy="152" r="6" fill={IVORY} stroke={NAVY} strokeWidth="4" />
        </g>

        {/* neck */}
        <rect x="243" y="220" width="36" height="36" rx="14" fill={SKIN_SHADOW} stroke={NAVY} strokeWidth="5" />
        {/* head */}
        <circle cx="261" cy="182" r="44" fill={SKIN} stroke={NAVY} strokeWidth="6" />
        {/* hair / cap */}
        <path d="M217 176a44 44 0 0 1 88 0c-16-10-30-14-44-14s-28 4-44 14z" fill={NAVY} />
        <path d="M218 176c10-30 44-40 70-26 12 6 20 16 22 28-20-10-36-14-48-14-16 0-30 4-44 12z" fill={TEAL} stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
        <path d="M248 154l10 20" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
        {/* face */}
        <circle cx="246" cy="186" r="4.5" fill={NAVY} />
        <circle cx="278" cy="186" r="4.5" fill={NAVY} />
        <path d="M244 204c10 9 24 9 34 0" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
        <circle cx="233" cy="200" r="6" fill={ORANGE} opacity="0.35" />
        <circle cx="291" cy="200" r="6" fill={ORANGE} opacity="0.35" />
      </g>

      {/* Toolbox */}
      <g>
        <rect x="380" y="398" width="112" height="64" rx="12" fill={ORANGE} stroke={NAVY} strokeWidth="6" />
        <path d="M380 420h112" stroke={NAVY} strokeWidth="5" />
        <path d="M414 398v-18a22 22 0 0 1 44 0v18" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />
        <rect x="426" y="428" width="20" height="14" rx="4" fill={IVORY} stroke={NAVY} strokeWidth="4" />
        {/* tools poking out */}
        <rect x="398" y="366" width="12" height="34" rx="5" fill={TEAL} stroke={NAVY} strokeWidth="4" />
        <path d="M398 366l6-12 6 12z" fill={TEAL} stroke={NAVY} strokeWidth="4" strokeLinejoin="round" />
        <rect x="464" y="372" width="10" height="28" rx="4" fill={IVORY} stroke={NAVY} strokeWidth="4" />
        <circle cx="469" cy="372" r="8" fill={IVORY} stroke={NAVY} strokeWidth="4" />
      </g>

      {/* Small sparkle accents */}
      <path d="M144 186l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill={ORANGE} stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <path d="M432 300l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={WHITE} stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <path d="M84 308c4-6 10-6 14 0" stroke={TEAL_DARK} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
