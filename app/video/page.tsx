import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowLeft, Clapperboard, Film, Timer, Wand2 } from "lucide-react";
import { VideoLab } from "@/components/video/video-lab";
import { MOTION_PRESETS } from "@/lib/video-lab";
import "./video.css";

const COPY = {
  pt: {
    back: "Vídeo e motion",
    kicker: "Video Playground",
    title: "Compor movimento, frame a frame.",
    intro:
      "Quinze composições desenhadas em canvas, com timeline real, texto, cor, tipografia, easing, duração, proporções e escala de exportação. O que vês é o frame que exportas: PNG para uma imagem, WebM quando o browser suporta MediaRecorder.",
    honest:
      "Não é um editor de vídeo. É um laboratório para testar uma ideia, guardar os parâmetros e levar a receita para Remotion, Motion Canvas, FFmpeg ou uma ferramenta de edição.",
    timeline: "Timeline e reprodução",
    parameters: "Parâmetros",
    export: "Exportação",
    tools: "Ferramentas para produção",
  },
  en: {
    back: "Video and motion",
    kicker: "Video Playground",
    title: "Compose motion, frame by frame.",
    intro:
      "Fifteen compositions drawn on canvas with a real timeline, text, colour, typeface, easing, duration, aspect ratios and export scale. What you see is the frame you export: PNG for a still, WebM when the browser supports MediaRecorder.",
    honest:
      "This is not a video editor. It is a laboratory to test an idea, save the parameters and take the recipe into Remotion, Motion Canvas, FFmpeg or an editing tool.",
    timeline: "Timeline and playback",
    parameters: "Parameters",
    export: "Export",
    tools: "Tools for production",
  },
} as const;

const TOOLS = [
  { href: "/library/item/video-remotion", pt: "Remotion", en: "Remotion", hintPt: "Vídeo em React", hintEn: "Video in React" },
  { href: "/library/item/video-motion-canvas", pt: "Motion Canvas", en: "Motion Canvas", hintPt: "Timeline em TypeScript", hintEn: "TypeScript timeline" },
  { href: "/library/item/video-ffmpeg", pt: "FFmpeg", en: "FFmpeg", hintPt: "Codificar e converter", hintEn: "Encode and convert" },
  { href: "/library/item/video-blender", pt: "Blender", en: "Blender", hintPt: "3D e render", hintEn: "3D and render" },
  { href: "/effects/lab/cinematic-motion", pt: "Signature Lab", en: "Signature Lab", hintPt: "Composição ao vivo", hintEn: "Live composition" },
];

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  return {
    title: locale === "en" ? "Video Playground — motion on a real timeline" : "Video Playground — movimento numa timeline real",
    description:
      locale === "en"
        ? "Compose matrix intros, kinetic titles, liquid transitions, radial spectra, lower thirds, captions and particle fields with a real timeline, presets and PNG/WebM export."
        : "Compõe intros Matrix, títulos cinéticos, transições líquidas, espectros radiais, lower thirds, legendas e campos de partículas com timeline real, presets e exportação PNG/WebM.",
    alternates: { canonical: "/video" },
  };
}

export default async function VideoPage() {
  const locale = (await cookies()).get("ddx-locale")?.value === "en" ? "en" : "pt";
  const copy = COPY[locale];
  return (
    <main className="video-page">
      <header className="video-hero">
        <Link href="/library/world/motion" className="video-back">
          <ArrowLeft size={14} /> {copy.back}
        </Link>
        <p className="kicker mt-5 flex items-center gap-1.5">
          <Clapperboard size={11} className="text-accent" /> {copy.kicker}
        </p>
        <h1>{copy.title}</h1>
        <p className="video-hero__intro">{copy.intro}</p>
        <div className="video-hero__meta">
          <span><Film size={11} /> {MOTION_PRESETS.length} presets</span>
          <span><Timer size={11} /> {copy.timeline}</span>
          <span><Wand2 size={11} /> PNG · WebM</span>
        </div>
      </header>

      <div className="video-body">
        <VideoLab />
        <p className="video-page__honest">{copy.honest}</p>

        <section className="video-tools" aria-labelledby="video-tools-title">
          <h2 id="video-tools-title">{copy.tools}</h2>
          <div className="video-tools__grid">
            {TOOLS.map((tool) => (
              <Link key={tool.href} href={tool.href}>
                <strong>{locale === "en" ? tool.en : tool.pt}</strong>
                <span>{locale === "en" ? tool.hintEn : tool.hintPt}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
