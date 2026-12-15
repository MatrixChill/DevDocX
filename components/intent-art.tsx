import { BrandMark } from "@/components/brand-mark";

/**
 * Small, self-contained graphic for each of the four intentions.
 * Pure DOM/SVG with CSS transitions; `aria-hidden` because the text beside it
 * already says what the card is.
 */
export function IntentArt({ kind }: { kind: "learn" | "tools" | "build" | "design" }) {
  return (
    <div className={`intent-art intent-art--${kind}`} aria-hidden="true">
      {kind === "learn" && (
        <>
          <svg viewBox="0 0 120 64" className="intent-art__plot" fill="none">
            <path d="M2 58H118" stroke="currentColor" strokeOpacity="0.16" />
            <path
              className="intent-art__path"
              d="M6 54C24 52 30 40 44 38C58 36 62 24 78 22C92 20 102 12 114 8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle className="intent-art__tip" cx="114" cy="8" r="3" fill="currentColor" />
          </svg>
          <div className="intent-art__steps">
            <span />
            <span />
            <span />
          </div>
        </>
      )}

      {kind === "tools" && (
        <>
          <div className="intent-art__terminal">
            <div className="intent-art__bar">
              <i />
              <i />
              <i />
            </div>
            <p>
              <span>›</span> run dev
              <b />
            </p>
            <p className="intent-art__dim">
              <span>✓</span> ready in 312 ms
            </p>
          </div>
          <div className="intent-art__tiles">
            <span>
              <BrandMark mark="react" size={14} />
            </span>
            <span>
              <BrandMark mark="github" size={14} />
            </span>
            <span>
              <BrandMark mark="python" size={14} />
            </span>
          </div>
        </>
      )}

      {kind === "build" && (
        <div className="intent-art__blocks">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span className="intent-art__seam" />
        </div>
      )}

      {kind === "design" && (
        <>
          <div className="intent-art__wash" />
          <div className="intent-art__glass">
            <span className="intent-art__glass-rim" />
            <span className="intent-art__glass-dot" />
          </div>
          <div className="intent-art__chip">Liquid Glass</div>
        </>
      )}
    </div>
  );
}
