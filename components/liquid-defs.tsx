/**
 * One shared SVG filter set for glass edges.
 * feTurbulence + feDisplacementMap distort the rim highlight, which is how the
 * liquid-glass edge reads as an optical lens instead of a plain border.
 * Rendered once; filters are referenced by id from CSS.
 */
export function LiquidDefs() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
      <defs>
        <filter id="ddx-refract" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.014" numOctaves="2" seed="7" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="1.4" result="soft" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="soft"
            scale="9"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="ddx-refract-strong" x="-25%" y="-25%" width="150%" height="150%">
          <feTurbulence type="fractalNoise" baseFrequency="0.014 0.01" numOctaves="2" seed="3" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="1.8" result="soft" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="soft"
            scale="18"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <radialGradient id="ddx-lens-fill" cx="35%" cy="22%" r="80%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.34" />
          <stop offset="45%" stopColor="var(--surface-3)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--surface)" stopOpacity="0.82" />
        </radialGradient>
      </defs>
    </svg>
  );
}
