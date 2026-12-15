"use client";

import type { SignatureValues } from "@/lib/signature-lab";
import { Ferrofluid, FluidOrb, GlassOrb, HoloMaterial, LightTunnel, Procedural3D } from "@/components/signature/gpu-demos";
import { ParticleMorph } from "@/components/signature/particle-morph";
import { InteractiveFluid } from "@/components/signature/interactive-fluid";
import { KineticType } from "@/components/signature/kinetic-type";
import { MagneticInterface } from "@/components/signature/magnetic-interface";
import { PageTransition } from "@/components/signature/page-transition";
import { CinematicMotion } from "@/components/signature/cinematic-motion";
import { DepthField } from "@/components/signature/depth-field";
import { HalftoneBloom } from "@/components/signature/halftone-bloom";
import { GravityField, SilkRibbon, VoronoiGlass } from "@/components/signature/interactive-demos";
import { HologramCard, Kinetic3D, LogoReveal } from "@/components/signature/dom-demos";

export function DemoView({
  id,
  values,
  colors,
  playing,
  locale,
  label,
}: {
  id: string;
  values: SignatureValues;
  colors: [string, string, string];
  playing: boolean;
  locale: "pt" | "en";
  label: string;
}) {
  switch (id) {
    case "fluid-orb":
      return <FluidOrb values={values} colors={colors} playing={playing} locale={locale} label={label} />;
    case "glass-orb":
      return <GlassOrb values={values} colors={colors} playing={playing} locale={locale} label={label} />;
    case "particle-morph":
      return <ParticleMorph values={values} colors={colors} playing={playing} label={label} />;
    case "interactive-fluid":
      return <InteractiveFluid values={values} colors={colors} playing={playing} label={label} />;
    case "kinetic-type":
      return <KineticType values={values} colors={colors} playing={playing} label={label} />;
    case "holo-material":
      return <HoloMaterial values={values} colors={colors} playing={playing} locale={locale} label={label} />;
    case "page-transition":
      return <PageTransition values={values} colors={colors} playing={playing} locale={locale} label={label} />;
    case "magnetic-interface":
      return <MagneticInterface values={values} colors={colors} playing={playing} locale={locale} label={label} />;
    case "procedural-3d":
      return <Procedural3D values={values} colors={colors} playing={playing} locale={locale} label={label} />;
    case "cinematic-motion":
      return <CinematicMotion values={values} colors={colors} playing={playing} label={label} />;
    case "depth-field":
      return <DepthField values={values} colors={colors} playing={playing} label={label} />;
    case "halftone-bloom":
      return <HalftoneBloom values={values} colors={colors} playing={playing} label={label} />;
    case "ferrofluid":
      return <Ferrofluid values={values} colors={colors} playing={playing} locale={locale} label={label} />;
    case "light-tunnel":
      return <LightTunnel values={values} colors={colors} playing={playing} locale={locale} label={label} />;
    case "gravity-field":
      return <GravityField values={values} colors={colors} playing={playing} label={label} />;
    case "voronoi-glass":
      return <VoronoiGlass values={values} colors={colors} playing={playing} label={label} />;
    case "silk-ribbon":
      return <SilkRibbon values={values} colors={colors} playing={playing} label={label} />;
    case "hologram-card":
      return <HologramCard values={values} colors={colors} playing={playing} label={label} />;
    case "kinetic-3d":
      return <Kinetic3D values={values} colors={colors} playing={playing} label={label} />;
    case "logo-reveal":
      return <LogoReveal values={values} colors={colors} playing={playing} label={label} />;
    default:
      return null;
  }
}
