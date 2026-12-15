import clsx from "clsx";
import type { PreviewSpec } from "@/lib/preview";
import { captureFor, captureSrc } from "@/lib/preview-captures";

/**
 * A local, honest representation of what a resource is for.
 *
 * It is a drawing, not a capture: no iframe, no third-party script and no
 * remote image. The visible chip says which kind of representation it is.
 * Colour is used per content kind, so a grid does not turn into one colour.
 */
export type PreviewResource = {
  name: string;
  category: string;
  summary: string;
  tags: string[];
  platforms: string[];
  install?: { label: string; command: string }[];
  url: string;
  pricing: string;
  licenseGroup: string;
  useClass?: string;
};

export type PreviewBrand = {
  key: string;
  src: string;
  tone: "color" | "dark" | "light";
  title?: string;
};

const STYLE_TAGS = new Set([
  "liquid-glass", "glassmorphism", "neumorphism", "claymorphism", "bento", "minimal",
  "brutalism", "cyberpunk", "retro", "aurora", "terminal-ui", "material", "fluent",
  "spatial", "editorial", "dark-ui",
]);

function leaf(category: string): string {
  return (category.split("/").at(-1) ?? category).replaceAll("-", " ");
}

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "devdocx";
  }
}

function styleOf(tags: string[]): string | undefined {
  return tags.find((tag) => STYLE_TAGS.has(tag));
}

function shortName(name: string, max = 26): string {
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
}

function Chrome({ label = "preview" }: { label?: string }) {
  return (
    <div className="pv-chrome" aria-hidden="true">
      <span className="pv-chrome__dots"><i /><i /><i /></span>
      <span className="pv-chrome__label">{label}</span>
    </div>
  );
}

const MODE_LABELS = {
  illustrative: { pt: "representação própria", en: "our own representation" },
  "usage-example": { pt: "exemplo oficial", en: "official example" },
  diagram: { pt: "diagrama educativo", en: "educational diagram" },
  reference: { pt: "referência", en: "reference" },
} as const;

export function ResourcePreview({
  resource,
  spec,
  brand,
  compact = false,
  className,
  locale = "pt",
}: {
  resource: PreviewResource;
  spec: PreviewSpec;
  brand?: PreviewBrand | null;
  compact?: boolean;
  className?: string;
  /** Only the two interface chips change language; the drawing itself has no text. */
  locale?: "pt" | "en";
}) {
  const style = styleOf(resource.tags);
  const command = resource.install?.[0]?.command;
  const chips = resource.tags.slice(0, 3);
  const category = leaf(resource.category);
  const capture = captureFor(resource.url);

  return (
    <div
      className={clsx("res-preview", compact && "res-preview--compact", className)}
      data-kind={spec.kind}
      data-style={style}
      data-mode={spec.mode}
      title={spec.attribution}
    >
      <div className="res-preview__surface" aria-hidden="true">
        {spec.kind === "website" && capture?.desktop ? (
          <div className="pv-capture">
            {/* eslint-disable-next-line @next/next/no-img-element -- locally captured JPG with a fixed manifest entry */}
            <img src={captureSrc(capture.desktop)} alt="" loading="lazy" decoding="async" draggable={false} />
            <span className="pv-capture__label">{locale === "en" ? "Authentic capture" : "Captura autêntica"}</span>
          </div>
        ) : spec.kind === "website" && (
          <div className="pv-browser">
            <Chrome label={host(resource.url)} />
            <div className="pv-site">
              <div className="pv-site__nav"><i /><i /><i className="pv-site__cta" /></div>
              <div className="pv-site__hero">
                <span className="pv-site__kicker">{category}</span>
                <span className="pv-site__title">{shortName(resource.name)}</span>
                <span className="pv-site__line" />
                <span className="pv-site__line pv-site__line--short" />
              </div>
              <div className="pv-site__cards"><i /><i /><i /></div>
            </div>
          </div>
        )}

        {spec.kind === "component" && (
          <div className="pv-component">
            <span className="pv-component__kicker">{category}</span>
            <div className="pv-component__card">
              <span className="pv-component__avatar">
                {brand ? (
                  // eslint-disable-next-line @next/next/no-img-element -- trusted local brand SVG; the optimizer only accepts raster sources
                  <img src={brand.src} alt="" width={22} height={22} data-tone={brand.tone} loading="lazy" decoding="async" />
                ) : (
                  <i />
                )}
              </span>
              <span className="pv-component__text">
                <b>{shortName(resource.name, 18)}</b>
                <i />
              </span>
              <span className="pv-component__button">Abrir</span>
            </div>
            <div className="pv-component__states">
              <span>normal</span><span>hover</span><span>focus</span><span>active</span>
            </div>
          </div>
        )}

        {spec.kind === "effect" && (
          <div className="pv-effect">
            <div className="pv-effect__orb"><i /><i /><i /><i /></div>
            <div className="pv-effect__grid" />
            <div className="pv-effect__controls">
              <span /><span /><span /><b />
            </div>
          </div>
        )}

        {spec.kind === "framework" && (
          <div className="pv-framework">
            <div className="pv-framework__code">
              <Chrome label={command ? "official command" : category} />
              <div className="pv-framework__lines">
                {command ? (
                  <>
                    <span className="pv-framework__prompt">$</span>
                    <code>{command}</code>
                  </>
                ) : (
                  <>
                    <span className="pv-framework__comment"># {resource.name}</span>
                    <span className="pv-framework__comment"># {category}</span>
                    <span className="pv-framework__rule" />
                  </>
                )}
              </div>
            </div>
            <div className="pv-framework__stack">
              <i /><i /><i />
              <span>{resource.platforms.slice(0, 3).join(" · ")}</span>
            </div>
          </div>
        )}

        {spec.kind === "app" && (
          <div className="pv-app">
            <Chrome label={shortName(resource.name, 22)} />
            <div className="pv-app__body">
              <div className="pv-app__rail"><i /><i /><i /><i /></div>
              <div className="pv-app__main">
                <span className="pv-app__title">{shortName(resource.name, 20)}</span>
                <div className="pv-app__row"><i /><i /><i /></div>
                <div className="pv-app__tiles"><i /><i /><i /><i /></div>
              </div>
            </div>
          </div>
        )}

        {spec.kind === "cli" && (
          <div className="pv-cli">
            <Chrome label="terminal" />
            <div className="pv-cli__screen">
              <span className="pv-cli__path">{host(resource.url)}</span>
              {command ? (
                <p><b>$</b> {command}</p>
              ) : (
                <p><b>$</b> <span className="pv-cli__muted"># {resource.name}</span></p>
              )}
              <p className="pv-cli__muted"># {category} · {resource.platforms.slice(0, 2).join(" · ")}</p>
              <span className="pv-cli__cursor" />
            </div>
          </div>
        )}

        {spec.kind === "skill" && (
          <div className="pv-flow">
            <span className="pv-flow__node pv-flow__node--input">Pedido</span>
            <span className="pv-flow__arrow">→</span>
            <span className="pv-flow__node pv-flow__node--core">{shortName(resource.name, 16)}</span>
            <span className="pv-flow__arrow">→</span>
            <span className="pv-flow__node pv-flow__node--output">Resultado</span>
            <div className="pv-flow__chips">{chips.map((chip) => <i key={chip}>{chip}</i>)}</div>
          </div>
        )}

        {spec.kind === "mcp" && (
          <div className="pv-flow pv-flow--mcp">
            <span className="pv-flow__node pv-flow__node--input">Agente</span>
            <span className="pv-flow__arrow">↔</span>
            <span className="pv-flow__node pv-flow__node--core">{shortName(resource.name, 15)}</span>
            <span className="pv-flow__arrow">↔</span>
            <span className="pv-flow__node pv-flow__node--output">{host(resource.url)}</span>
            <div className="pv-flow__chips"><i>permissões na documentação</i><i>local</i></div>
          </div>
        )}

        {spec.kind === "prompt" && (
          <div className="pv-prompt">
            <span className="pv-prompt__label">estrutura do prompt</span>
            {["Papel", "Contexto", "Limites", "Critério de prova"].map((label, index) => (
              <span key={label} className="pv-prompt__block" data-row={index}>
                <b>{label}</b><i />
              </span>
            ))}
            <span className="pv-prompt__variable">{"{{variável}}"}</span>
          </div>
        )}

        {spec.kind === "security" && (
          <div className="pv-security">
            <div className="pv-security__layers">
              <span data-layer="network">Rede</span>
              <span data-layer="app">Aplicação</span>
              <span data-layer="data">Dados</span>
            </div>
            <div className="pv-security__shield">
              <span>{resource.useClass === "dual-use" ? "dupla utilização" : resource.useClass === "threat-analysis" ? "análise" : "defesa"}</span>
              <i />
            </div>
            <span className="pv-security__note">dados sintéticos · fins educativos</span>
          </div>
        )}

        {spec.kind === "video" && (
          <div className="pv-video">
            <div className="pv-video__frame">
              <span className="pv-video__play">▶</span>
              <span className="pv-video__label">{shortName(resource.name, 20)}</span>
              <div className="pv-video__wave">{[...Array(14)].map((_, index) => <i key={index} style={{ height: `${18 + ((index * 17) % 52)}%` }} />)}</div>
            </div>
            <div className="pv-video__timeline"><i /><b /><i /><i /><b /></div>
          </div>
        )}

        {spec.kind === "font" && (
          <div className="pv-font">
            <span className="pv-font__glyph">Aa</span>
            <div className="pv-font__meta">
              <span className="pv-font__alphabet">ABCDEFGHIJKLM<br />abcdefghijklm 0123</span>
              <span className="pv-font__weights"><i>300</i><i>400</i><i>700</i></span>
              <span className="pv-font__note">amostra com a tipografia do sistema</span>
            </div>
          </div>
        )}

        {spec.kind === "palette" && (
          <div className="pv-palette">
            <div className="pv-palette__swatches">
              <i data-swatch="a" /><i data-swatch="b" /><i data-swatch="c" /><i data-swatch="d" /><i data-swatch="e" />
            </div>
            <div className="pv-palette__vars">
              <span>--color-a</span><span>--color-b</span><span>--color-c</span>
            </div>
            <div className="pv-palette__ui">
              <b>{shortName(resource.name, 16)}</b>
              <i /><span />
            </div>
          </div>
        )}

        {spec.kind === "book" && (
          <div className="pv-book">
            <div className="pv-book__cover">
              <span>{category}</span>
              <b>{shortName(resource.name, 22)}</b>
              <i>DevDocX</i>
            </div>
            <div className="pv-book__index">
              <span /><span /><span /><span /><span />
            </div>
          </div>
        )}

        {spec.kind === "game" && (
          <div className="pv-game">
            <div className="pv-game__grid" />
            <div className="pv-game__blocks"><i /><i /><i /><i /></div>
            <div className="pv-game__hud"><span>HP</span><i /><span>score</span></div>
            <span className="pv-game__pad">◆</span>
          </div>
        )}

        {spec.kind === "asset" && (
          <div className="pv-asset">
            <div className="pv-asset__cube"><i /><i /><i /></div>
            <span className="pv-asset__axis">x · y · z</span>
          </div>
        )}
      </div>

      <span className="res-preview__tag">{MODE_LABELS[spec.mode][locale]}</span>
      {spec.availability === "needs-review" && (
        <span className="res-preview__warn">{locale === "en" ? "needs review" : "em revisão"}</span>
      )}
    </div>
  );
}
