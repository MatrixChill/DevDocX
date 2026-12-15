import clsx from "clsx";

/**
 * Page-specific decorative entrance. Everything here is aria-hidden and CSS
 * only; the heading and copy carry the meaning. Hidden below `lg` so mobile
 * keeps its space and its paint budget.
 */
export function HeroMotif({
  variant,
  locale = "pt",
}: {
  variant: "atlas" | "constellation" | "prompt" | "vision" | "workspace";
  locale?: "pt" | "en";
}) {
  return (
    <div className={clsx("hero-motif", `hero-motif--${variant}`)} aria-hidden="true">
      {variant === "atlas" && (
        <>
          <span className="atlas-ring atlas-ring--a" />
          <span className="atlas-ring atlas-ring--b" />
          <span className="atlas-ring atlas-ring--c" />
          <span className="atlas-core" />
          {[0, 1, 2, 3, 4].map((particle) => (
            <span key={particle} className={`atlas-particle atlas-particle--${particle}`} />
          ))}
        </>
      )}

      {variant === "constellation" && (
        <svg viewBox="0 0 340 190" role="presentation">
          <path className="constellation-line" d="M20 150 L92 96 L168 122 L236 54 L318 92" />
          <path className="constellation-line constellation-line--soft" d="M92 96 L128 30 L236 54" />
          {[
            [20, 150],
            [92, 96],
            [168, 122],
            [236, 54],
            [318, 92],
            [128, 30],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} className="constellation-node" cx={x} cy={y} r={4} />
          ))}
        </svg>
      )}

      {variant === "prompt" && (
        <div className="prompt-stack">
          {(locale === "en" ? ["role", "context", "limits", "proof criterion"] : ["papel", "contexto", "limites", "critério de prova"]).map((label, index) => (
            <span key={label} className={`prompt-block prompt-block--${index}`}>
              {label}
            </span>
          ))}
        </div>
      )}

      {variant === "vision" && (
        <div className="vision-path">
          {(locale === "en" ? ["idea", "plan", "project"] : ["ideia", "plano", "projeto"]).map((label) => (
            <span key={label} className="vision-node">
              {label}
            </span>
          ))}
        </div>
      )}

      {variant === "workspace" && (
        <div className="workspace-tiles">
          {(locale === "en" ? ["tools", "notes", "tasks", "export"] : ["ferramentas", "notas", "tarefas", "export"]).map((label) => (
            <span key={label} className="workspace-tile">
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
