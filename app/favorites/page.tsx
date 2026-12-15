import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SavedClient } from "./saved-client";
import "./saved.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  return locale === "en"
    ? {
        title: "Saved resources and collections",
        description: "Your local DevDocX library: components, effects, video, inspiration, prompts and 3D resources, exportable as JSON.",
      }
    : {
        title: "Favoritos, guardados e coleções",
        description: "A tua biblioteca local do DevDocX: componentes, efeitos, vídeo, inspiração, prompts e recursos 3D, exportável em JSON.",
      };
}

export default async function FavoritesPage() {
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  return (
    <main className="saved-page-wrap">
      <header className="saved-hero">
        <p className="kicker">{locale === "en" ? "Personal library" : "Biblioteca pessoal"}</p>
        <h1>{locale === "en" ? "Everything you saved." : "Tudo o que guardaste."}</h1>
        <p>
          {locale === "en"
            ? "One place for tools, effects, components, inspiration, prompts and presets. Stored only in this browser; no account, sync or telemetry."
            : "Um só lugar para ferramentas, efeitos, componentes, inspiração, prompts e presets. Guardado apenas neste browser; sem conta, sincronização ou telemetria."}
        </p>
      </header>
      <SavedClient />
    </main>
  );
}
