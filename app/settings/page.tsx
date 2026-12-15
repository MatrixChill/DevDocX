import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SettingsPanel } from "@/components/settings-panel";
import { TourLauncher } from "@/components/guided-tour";
import buildInfo from "@/lib/build-info.json";

async function locale() {
  return (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
}

export async function generateMetadata(): Promise<Metadata> {
  const en = (await locale()) === "en";
  return en
    ? {
        title: "Preferences",
        description: "Theme, text size, transparency, motion, focus mode and export of DevDocX local preferences.",
      }
    : {
        title: "Preferências",
        description:
          "Tema, tamanho do texto, transparência, movimento, modo foco e exportação das preferências locais do DevDocX.",
      };
}

export default async function SettingsPage() {
  const en = (await locale()) === "en";
  return (
    <div>
      <section className="page-hero border-b border-line bg-surface/30">
        <div className="mx-auto max-w-[900px] px-5 py-9">
          <p className="kicker">{en ? "Preferences" : "Preferências"}</p>
          <h1 className="t-page mt-2">{en ? "The site adapts to you, not the other way round." : "O site adapta-se a ti, não o contrário."}</h1>
          <p className="t-body mt-3 max-w-[62ch]">
            {en
              ? "Everything on this page works without an account or a server. Choices apply immediately and are stored only in this browser."
              : "Tudo nesta página funciona sem conta e sem servidor. As escolhas aplicam-se de imediato e ficam guardadas apenas neste browser."}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <TourLauncher label={en ? "Repeat guided tour" : "Repetir tutorial guiado"} />
            <span className="text-[calc(12px*var(--ts))] text-fg-faint">
              {en ? "Nine steps over the real interface. You can stop at any time." : "Nove etapas na interface real. Podes interromper a qualquer momento."}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[900px] px-5 py-8">
        <SettingsPanel />

        {/* The build tells an auditor which tree the preview is serving. It
            holds no paths, no environment values and no account data. */}
        <section className="mt-6 rounded-xl border border-line bg-surface/40 p-4" aria-labelledby="build-info">
          <h2 id="build-info" className="kicker">
            {en ? "Version and build" : "Versão e build"}
          </h2>
          <dl className="mt-2 grid gap-1 font-mono text-[calc(11.5px*var(--ts))] text-fg-muted sm:grid-cols-[auto_1fr]">
            <dt className="text-fg-faint">{en ? "Version" : "Versão"}</dt>
            <dd>{buildInfo.version}</dd>
            <dt className="text-fg-faint">{en ? "Commit" : "Commit"}</dt>
            <dd>
              {buildInfo.commit}
              {buildInfo.dirty && (
                <span className="text-warn"> · {en ? "uncommitted changes" : "alterações não confirmadas"}</span>
              )}
            </dd>
            <dt className="text-fg-faint">{en ? "Built at" : "Gerado em"}</dt>
            <dd>{buildInfo.builtAt.slice(0, 16).replace("T", " ")} UTC</dd>
          </dl>
          <p className="mt-2 text-[calc(11.5px*var(--ts))] leading-relaxed text-fg-faint">
            {en
              ? "If this does not match the commit under review, the preview is serving an older build."
              : "Se isto não corresponder ao commit em revisão, o preview está a servir um build antigo."}
          </p>
        </section>
      </div>
    </div>
  );
}
