"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  Clipboard,
  ExternalLink,
  FolderPlus,
  Gauge,
  Info,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DemoLab } from "@/components/library/demo-lab";
import { LIBRARY_LICENSE_EN } from "@/lib/library-copy-en";
import { CaptureFrame } from "@/components/library/capture-frame";
import { ResourceMark } from "@/components/resource-mark";
import { captureFor } from "@/lib/preview-captures";
import { SavedButton } from "@/components/saved-button";
import { useI18n } from "@/lib/i18n";
import { paletteForItem, subcategoryFor, type LibraryItem } from "@/lib/library";
import { addToCollection, createCollection, libraryRef, useSaved } from "@/lib/saved";
import { librarySourceKey } from "@/lib/library-sources";
import { clearPageIdentity, setPageIdentity } from "@/lib/page-identity";

const KIND_GLYPH: Record<LibraryItem["kind"], string> = {
  component: "</>",
  effect: "✦",
  video: "▶",
  inspiration: "◫",
  asset3d: "◇",
};

const KIND_LABEL = {
  component: { pt: "Componente", en: "Component" },
  effect: { pt: "Efeito", en: "Effect" },
  video: { pt: "Vídeo e motion", en: "Video & motion" },
  inspiration: { pt: "Inspiração", en: "Inspiration" },
  asset3d: { pt: "3D e assets", en: "3D & assets" },
} as const;

const PREVIEW_LABEL = {
  interactive: { pt: "Demonstração interativa própria", en: "Our own interactive demo" },
  authorized: { pt: "Demonstração autorizada", en: "Authorised demo" },
  audiovisual: { pt: "Pré-visualização audiovisual", en: "Audiovisual preview" },
  external: { pt: "Demonstração externa", en: "External demo" },
} as const;

const AREA_LABEL = {
  interface: { pt: "Design de interfaces", en: "Interface design" },
  effects: { pt: "Efeitos e animações", en: "Effects and animation" },
  video: { pt: "Vídeo e motion graphics", en: "Video and motion graphics" },
  "3d": { pt: "3D e recursos gráficos", en: "3D and graphic assets" },
  development: { pt: "Desenvolvimento", en: "Development" },
  ai: { pt: "Inteligência artificial", en: "Artificial intelligence" },
  learning: { pt: "Aprendizagem", en: "Learning" },
} as const;

export function LibraryItemDetail({
  item,
  related,
  prompts,
}: {
  item: LibraryItem;
  related: LibraryItem[];
  prompts: { pt: string; en: string };
}) {
  const { locale, t } = useI18n();
  const { collections } = useSaved();
  const [copied, setCopied] = useState(false);
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [newCollection, setNewCollection] = useState("");
  const [addedTo, setAddedTo] = useState<string | null>(null);
  const description = locale === "en" && item.descriptionEn ? item.descriptionEn : item.descriptionPt;
  const untranslated = locale === "en" && !item.descriptionEn;
  const preview = PREVIEW_LABEL[item.preview][locale];
  const displayName = locale === "en" && item.nameEn ? item.nameEn : item.name;
  // The shell breadcrumb reads this, so it shows the resource name, not the id.
  const pathname = usePathname();
  useEffect(() => {
    setPageIdentity(pathname, displayName);
    return () => clearPageIdentity(pathname);
  }, [displayName, pathname]);
  const palette = paletteForItem(item.id);
  const prompt = locale === "en" ? prompts.en : prompts.pt;
  const ref = libraryRef(item.id);
  const docsUrl = item.docsUrl ?? item.sourceUrl;

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function addTo(collectionId: string) {
    const collection = collections.find((entry) => entry.id === collectionId);
    addToCollection(collectionId, ref);
    setAddedTo(collection?.name ?? null);
    setCollectionOpen(false);
    setTimeout(() => setAddedTo(null), 2200);
  }

  return (
    <main className="item-page">
      <div className="item-page__top">
        <Link href="/library" className="item-back">
          <ArrowLeft size={14} /> {t("library.back")}
        </Link>
        <div className="item-page__meta-top">
          <span>{KIND_LABEL[item.kind][locale]}</span>
          <span aria-hidden="true">/</span>
          <span>{AREA_LABEL[item.area][locale]}</span>
        </div>
      </div>

      <section className="item-hero" data-has-demo={item.demo ? "true" : undefined}>
        <div className="item-hero__copy">
          <div className="item-source">
            <ResourceMark slug={`source-${item.source}`} name={item.sourceName} size={28} priority />
            <Link href={`/library/source/${librarySourceKey(item.source)}`} className="kicker item-source__link">
              {item.sourceName}
            </Link>
          </div>
          <h1>{displayName}</h1>
          <p className="item-hero__intro">
            {description}
            {untranslated && <span className="item-original-note"> · {t("library.originalLanguageNote")}</span>}
          </p>
          <div className="item-hero__tags">
            <span className={`item-preview item-preview--${item.preview}`}>{preview}</span>
            <span className="item-tag">{locale === "en" ? LIBRARY_LICENSE_EN[item.license] ?? item.license : item.license}</span>
            <span className="item-tag">{item.pricing === "free" ? t("common.free") : item.pricing === "paid" ? t("common.paid") : t("common.unknown")}</span>
            {item.previewPending && (
              <span className="item-tag">
                {locale === "en" ? "Own preview pending" : "Preview próprio pendente"}
              </span>
            )}
          </div>
          <div className="item-actions">
            <SavedButton itemRef={ref} name={displayName} />
            <div className="item-collection">
              <button type="button" className="item-action" onClick={() => setCollectionOpen((open) => !open)} aria-expanded={collectionOpen}>
                <FolderPlus size={14} /> {t("library.addCollection")}
              </button>
              {collectionOpen && (
                <div className="item-collection__menu">
                  {collections.length === 0 && <p>{t("saved.collectionEmpty")}</p>}
                  {collections.map((collection) => (
                    <button key={collection.id} type="button" onClick={() => addTo(collection.id)}>
                      {collection.name}
                      <span>{collection.items.length}</span>
                    </button>
                  ))}
                  <div className="item-collection__new">
                    <input
                      value={newCollection}
                      onChange={(event) => setNewCollection(event.target.value)}
                      placeholder={t("saved.collectionName")}
                      aria-label={t("saved.collectionName")}
                      maxLength={120}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newCollection.trim()) return;
                        createCollection(newCollection);
                        setNewCollection("");
                      }}
                    >
                      {t("saved.create")}
                    </button>
                  </div>
                </div>
              )}
            </div>
            {item.preview === "interactive" ? (
              <Link href={item.href} className="item-action item-action--primary">
                {t("library.inspect")} <ArrowUpRight size={14} />
              </Link>
            ) : (
              <a href={item.demoUrl ?? item.sourceUrl} target="_blank" rel="noreferrer noopener" className="item-action item-action--primary">
                {t("library.openOriginal")} <ExternalLink size={14} />
              </a>
            )}
            <button type="button" className="item-action" onClick={copyPrompt}>
              {copied ? <Check size={14} /> : <Clipboard size={14} />} {copied ? t("library.promptCopied") : t("library.copyPrompt")}
            </button>
            {item.preview === "interactive" && (
              <Link href="/mixer" className="item-action">
                <Sparkles size={14} /> {locale === "en" ? "Open the Creative Mixer" : "Abrir o Creative Mixer"}
              </Link>
            )}
          </div>
          {addedTo && <p className="item-added" role="status">{t("saved.addedTo")} · {addedTo}</p>}
        </div>

        <div className={`item-stage ${item.demo ? "has-demo" : ""}`} data-palette={palette}>
          {item.demo ? (
            <DemoLab item={item} />
          ) : captureFor(item.sourceUrl) ? (
            <CaptureFrame capture={captureFor(item.sourceUrl)!} name={item.name} locale={locale} />
          ) : (
            <div className={`item-stage__art art-${item.kind}`}>
              <span className="item-stage__glyph" aria-hidden="true">{KIND_GLYPH[item.kind]}</span>
              <p>{item.sourceName}</p>
              <span className="item-stage__external">{preview}</span>
            </div>
          )}
          <div className="item-stage__caption">
            <Info size={12} />
            <span>
              {item.demo
                ? t("library.interactiveNote")
                : t("library.originalOnly")}
            </span>
          </div>
        </div>
      </section>

      <div className="item-info-grid">
        <section>
          <h2><Sparkles size={14} /> {t("library.what")}</h2>
          <p>{description}</p>
          <p className="item-muted">{t("library.previewHonesty")}</p>
        </section>
        <section>
          <h2><Layers size={14} /> {t("library.where")}</h2>
          <p>
            {locale === "en"
              ? item.descriptionEn
                ? `Use it when you need a ${AREA_LABEL[item.area].en.toLowerCase()} recipe like this one. The declared technique names stay in Portuguese, exactly as recorded in the library.`
                : `Open the original source to see where ${item.name} is used. This entry belongs to ${AREA_LABEL[item.area].en.toLowerCase()}; its editorial notes are in Portuguese only.`
              : `Usa quando precisas de ${subcategoryFor(item, locale)}. Pertence a ${AREA_LABEL[item.area].pt.toLowerCase()}.`}
          </p>
          <div className="item-tags">
            {[...item.tags, ...item.intents].filter(Boolean).slice(0, 10).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </section>
        <section>
          <h2><Gauge size={14} /> {t("library.requirements")}</h2>
          <p>
            {locale === "en" && !item.descriptionEn
              ? item.technologies[0] === "Nenhuma"
                ? "None"
                : item.technologies[0] || t("common.unknown")
              : item.technologies.filter(Boolean).join(" · ") || t("common.unknown")}
          </p>
          {locale === "en" && !item.descriptionEn && (
            <p className="item-muted">The technique is described in the original Portuguese entry below the official link.</p>
          )}
          <p className="item-muted">
            {locale === "en"
              ? "Open the official documentation before installing. DevDocX does not ship external packages or assume an API that is not documented."
              : "Abre a documentação oficial antes de instalar. O DevDocX não distribui pacotes externos nem assume APIs que não estejam documentadas."}
          </p>
        </section>
        {(item.techniquePt || item.outcomePt || item.difficulty) && (
          <section>
            <h2><Sparkles size={14} /> {locale === "en" ? "Creative read" : "Leitura criativa"}</h2>
            <p>
              {locale === "en" ? item.techniqueEn ?? item.techniquePt : item.techniquePt}
            </p>
            <p className="item-muted">
              {locale === "en" ? item.outcomeEn ?? item.outcomePt : item.outcomePt}
            </p>
            <p>
              {item.difficulty && (
                <span className="item-tag">
                  {locale === "en" ? "Difficulty" : "Dificuldade"}: {item.difficulty}
                </span>
              )}{" "}
              {item.interactivity && (
                <span className="item-tag">
                  {locale === "en" ? "Interaction" : "Interação"}: {item.interactivity}
                </span>
              )}
            </p>
          </section>
        )}
        <section>
          <h2><ShieldCheck size={14} /> {t("common.license")}</h2>
          <p>{locale === "en" ? LIBRARY_LICENSE_EN[item.license] ?? item.license : item.license}</p>
          <p className="item-muted">
            {locale === "en"
              ? item.source === "devdocx"
                ? "Original DevDocX demo; referenced libraries keep their own licences."
                : "Licence terms are set by the original author; check the linked source before reuse."
              : item.licenseNote ?? t("library.licenseNote")}
          </p>
          <div className="item-links">
            <a href={item.sourceUrl} target="_blank" rel="noreferrer noopener">{t("library.original")} <ExternalLink size={11} /></a>
            <a href={docsUrl} target="_blank" rel="noreferrer noopener">{t("common.docs")} <BookOpen size={11} /></a>
            {item.demoUrl && <a href={item.demoUrl} target="_blank" rel="noreferrer noopener">{t("common.demo")} <ExternalLink size={11} /></a>}
          </div>
        </section>
      </div>

      <section className="item-prompt">
        <div>
          <p className="kicker">{t("library.generatePrompt")}</p>
          <h2>{locale === "en" ? "A specification, not a wish." : "Uma especificação, não um desejo."}</h2>
          <p>{locale === "en" ? "Generated from the fields this entry actually has: source, licence, technology, limits and acceptance checks." : "Gerado a partir dos campos que esta entrada realmente tem: origem, licença, tecnologia, limites e critérios de aceitação."}</p>
        </div>
        <pre>{prompt}</pre>
        <button type="button" onClick={copyPrompt} className="item-action item-action--primary">
          {copied ? <Check size={14} /> : <Clipboard size={14} />} {copied ? t("library.promptCopied") : t("library.copyPrompt")}
        </button>
      </section>

      {related.length > 0 && (
        <section className="item-related">
          <div className="item-related__heading">
            <h2>{t("library.related")}</h2>
            <Link href="/library">{t("nav.library")} <ArrowUpRight size={12} /></Link>
          </div>
          <div className="item-related__grid">
            {related.map((entry) => (
              <Link key={entry.id} href={`/library/item/${entry.id}`} className="item-related__card">
                <ResourceMark slug={`source-${entry.source}`} name={entry.sourceName} size={30} />
                <div>
                  <strong>{locale === "en" && entry.nameEn ? entry.nameEn : entry.name}</strong>
                  <span>{entry.sourceName}</span>
                </div>
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
