import type { ReactNode } from "react";
import type { ExperienceSpec } from "@/lib/platform-experiences";

export type GalleryEngineConfig = {
  accent: string;
  speed: number;
  density: number;
  label: string;
};

export type EngineProps = {
  cfg: GalleryEngineConfig;
  params?: ExperienceSpec["params"];
  en: boolean;
  duration: string;
};

export type EngineComponent = (props: EngineProps) => ReactNode;
