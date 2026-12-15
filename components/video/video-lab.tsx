"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Clipboard,
  Download,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCcw,
  Save,
  Trash2,
  Video,
} from "lucide-react";
import {
  MOTION_EASES,
  MOTION_FONTS,
  MOTION_PRESETS,
  MOTION_RATIOS,
  deleteVideoPreset,
  motionPrompt,
  motionRecipe,
  readVideoPresets,
  saveVideoPreset,
  type MotionEase,
  type MotionFont,
  type MotionPreset,
  type MotionPresetId,
  type MotionRatio,
} from "@/lib/video-lab";
import { useI18n } from "@/lib/i18n";
import { SavedButton } from "@/components/saved-button";
import type { SavedRef } from "@/lib/saved";
import { saveStudioSelection } from "@/lib/studio-selections";
import { drawCinematicFrame } from "@/lib/cinematic";
import { parseWebmMetadata, type WebmMetadata } from "@/lib/webm";

type Options = {
  preset: MotionPresetId;
  text: string;
  sub: string;
  accent: string;
  seconds: number;
  ratio: MotionRatio;
  font: MotionFont;
  ease: MotionEase;
  scale: number;
};

const FONT = "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif";
const SERIF = "ui-serif, Georgia, Cambria, 'Times New Roman', serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

function primaryFont(font: MotionFont) {
  if (font === "serif") return SERIF;
  if (font === "mono") return MONO;
  return FONT;
}

function motionEase(ease: MotionEase, value: number) {
  const t = clamp(value);
  if (ease === "linear") return t;
  if (ease === "snap") return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function easeOut(value: number) {
  return 1 - Math.pow(1 - clamp(value), 3);
}

function hash(value: number) {
  const x = Math.sin(value * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function background(ctx: CanvasRenderingContext2D, w: number, h: number, accent: string) {
  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, "#05070a");
  gradient.addColorStop(0.55, "#0a0f0c");
  gradient.addColorStop(1, "#04060a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w * 0.2, h * 0.1, 0, w * 0.2, h * 0.1, w * 0.8);
  glow.addColorStop(0, `${accent}26`);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

function decodeTitle(text: string, progress: number, time: number) {
  const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>_";
  const solved = Math.floor(text.length * clamp((progress - 0.12) / 0.55));
  return text
    .split("")
    .map((char, index) => {
      if (char === " " || index < solved) return char;
      return glyphs[Math.floor(hash(index + Math.floor(time * 14)) * glyphs.length)] ?? "0";
    })
    .join("");
}

const MATRIX_GLYPHS = "01DEVCTX<>{}[]#*+";

/**
 * Deterministic frame renderer. Every preset is a function of progress `p`
 * (0..1), so the timeline, the PNG export and the recorded WebM all show the
 * same composition at the same time.
 */
export function drawMotion(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  options: Options,
  p: number,
) {
  const progress = clamp(p);
  const { preset, text, sub, accent, seconds } = options;
  const time = progress * seconds;
  const unit = Math.min(w, h);

  background(ctx, w, h, accent);

  if (preset === "signature-cinematic") {
    // One composition, two consumers: the Signature Lab stages this same
    // function, so the frame exported here is the frame reviewed there.
    drawCinematicFrame(ctx, w, h, time, {
      text,
      subtitle: sub,
      duration: seconds,
      intensity: 1,
      colors: [accent, "#dbeafe", "#05070b"],
    });
    return;
  }

  if (preset === "holographic-title") {
    const enter = motionEase(options.ease, clamp(progress / 0.4));
    const offset = (1 - enter) * unit * 0.12;
    const shift = Math.sin(progress * Math.PI * 2) * unit * 0.02;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${unit * 0.17}px ${primaryFont(options.font)}`;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "#2fd9ff";
    ctx.globalAlpha = 0.5;
    ctx.fillText(text.toUpperCase().slice(0, 16), w / 2 - offset - shift, h * 0.45);
    ctx.fillStyle = "#ff4fd8";
    ctx.fillText(text.toUpperCase().slice(0, 16), w / 2 + offset + shift, h * 0.45);
    ctx.restore();
    const foil = ctx.createLinearGradient(w * 0.12, h * 0.2, w * 0.88, h * 0.75);
    const phase = progress * 1.6;
    foil.addColorStop(0, `hsl(${185 + phase * 40} 90% 70%)`);
    foil.addColorStop(0.35, `hsl(${265 + phase * 25} 85% 72%)`);
    foil.addColorStop(0.6, `hsl(${315 + phase * 20} 80% 74%)`);
    foil.addColorStop(1, `hsl(${45 + phase * 15} 90% 76%)`);
    ctx.fillStyle = foil;
    ctx.globalAlpha = enter;
    ctx.fillText(text.toUpperCase().slice(0, 16), w / 2, h * 0.45);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = "#03110b";
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.4);
    ctx.restore();
    ctx.strokeStyle = `${accent}66`;
    ctx.lineWidth = 1;
    ctx.strokeRect(w * 0.08, h * 0.2, w * 0.84, h * 0.52);
    ctx.font = `${unit * 0.024}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.59);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "depth-transition") {
    const cx = w / 2;
    const cy = h * 0.45;
    ctx.save();
    ctx.strokeStyle = `${accent}22`;
    ctx.lineWidth = 1;
    for (let index = 0; index < 18; index += 1) {
      const angle = (index / 18) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * unit * 0.04, cy + Math.sin(angle) * unit * 0.04);
      ctx.lineTo(cx + Math.cos(angle) * w, cy + Math.sin(angle) * w);
      ctx.stroke();
    }
    for (let index = 0; index < 11; index += 1) {
      const z = ((index / 11 + progress * 1.15) % 1);
      const scale = 0.06 + z * z * 1.25;
      const alpha = (1 - z) * 0.7 * clamp(progress / 0.2);
      const width = w * 0.42 * scale;
      const height = h * 0.24 * scale;
      const px = cx + (hash(index + 2) - 0.5) * w * 0.34 * scale;
      const py = cy + (hash(index + 6) - 0.5) * h * 0.34 * scale;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = index % 2 ? accent : "#d8f5ff";
      ctx.lineWidth = Math.max(1, unit * 0.0025);
      ctx.strokeRect(px - width / 2, py - height / 2, width, height);
      ctx.fillStyle = `${accent}12`;
      ctx.fillRect(px - width / 2, py - height / 2, width, height);
    }
    ctx.globalAlpha = 1;
    const enter = motionEase(options.ease, clamp((progress - 0.35) / 0.4));
    ctx.globalAlpha = enter;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${unit * 0.14 * (0.7 + enter * 0.3)}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f4fbf7";
    ctx.shadowColor = accent;
    ctx.shadowBlur = unit * 0.05;
    ctx.fillText(text.toUpperCase().slice(0, 20), cx, cy);
    ctx.shadowBlur = 0;
    ctx.font = `${unit * 0.023}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), cx, cy + unit * 0.11);
    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "animated-aurora") {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const blobs = [
      { x: 0.26, y: 0.34, hue: "#43ffa5" },
      { x: 0.7, y: 0.3, hue: "#5ab0ff" },
      { x: 0.55, y: 0.76, hue: "#b06bff" },
      { x: 0.82, y: 0.7, hue: "#ff6bb5" },
    ];
    for (const [index, blob] of blobs.entries()) {
      const x = w * (blob.x + Math.sin(time * 0.28 + index) * 0.06);
      const y = h * (blob.y + Math.cos(time * 0.23 + index * 1.7) * 0.07);
      const radius = unit * (0.42 + Math.sin(time * 0.4 + index) * 0.08);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, `${blob.hue}52`);
      glow.addColorStop(0.55, `${blob.hue}16`);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
    ctx.save();
    for (let index = 0; index < 460; index += 1) {
      const x = hash(index + 3) * w;
      const y = hash(index * 7 + 1) * h;
      const alpha = 0.08 + hash(index + 9) * 0.18;
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fillRect(x, y, 1.2, 1.2);
    }
    ctx.restore();
    const enter = motionEase(options.ease, clamp(progress / 0.45));
    ctx.globalAlpha = enter;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${unit * 0.15}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f6fff9";
    ctx.fillText(text.toUpperCase().slice(0, 18), w / 2, h * 0.46);
    ctx.font = `${unit * 0.022}px ${MONO}`;
    ctx.fillStyle = "rgba(238,255,245,0.75)";
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.57);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.strokeRect(w * 0.06, h * 0.1, w * 0.88, h * 0.8);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "hud-sequence") {
    const cx = w * 0.5;
    const cy = h * 0.46;
    const phase = clamp(progress / 0.8);
    ctx.save();
    ctx.translate(cx, cy);
    for (let ring = 0; ring < 3; ring += 1) {
      const radius = unit * (0.24 + ring * 0.075);
      ctx.strokeStyle = ring === 0 ? `${accent}cc` : `${accent}55`;
      ctx.lineWidth = Math.max(1, unit * 0.0025);
      ctx.beginPath();
      ctx.arc(0, 0, radius, -Math.PI * 0.9, Math.PI * (0.4 + phase * 1.4));
      ctx.stroke();
      for (let tick = 0; tick < 36; tick += 1) {
        const angle = (tick / 36) * Math.PI * 2;
        const inner = radius - unit * (tick % 6 === 0 ? 0.014 : 0.007);
        ctx.globalAlpha = tick / 36 < phase ? 0.8 : 0.18;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        ctx.lineTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.font = `${unit * 0.018}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.textAlign = "left";
    ctx.fillText(`TARGET ${(phase * 100).toFixed(0).padStart(3, "0")}%`, -unit * 0.36, -unit * 0.32);
    ctx.fillText(`SYNC ${(Math.sin(time * 2) * 0.5 + 0.5).toFixed(3)}`, -unit * 0.36, -unit * 0.28);
    ctx.strokeStyle = `${accent}aa`;
    ctx.beginPath();
    ctx.moveTo(-unit * 0.05, 0);
    ctx.lineTo(unit * 0.05, 0);
    ctx.moveTo(0, -unit * 0.05);
    ctx.lineTo(0, unit * 0.05);
    ctx.stroke();
    ctx.restore();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${unit * 0.075}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f2fbf6";
    ctx.fillText(text.toUpperCase().slice(0, 18), cx, cy + unit * 0.012);
    ctx.font = `${unit * 0.02}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), cx, cy + unit * 0.085);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "ui-assembly") {
    const enter = (delay: number) => motionEase(options.ease, clamp((progress - delay) / 0.35));
    const panelWidth = w * 0.62;
    const panelHeight = h * 0.52;
    const px = (w - panelWidth) / 2;
    const py = (h - panelHeight) / 2 + unit * 0.04;
    ctx.save();
    ctx.translate(px, py);
    const shell = enter(0);
    ctx.globalAlpha = shell;
    rounded(ctx, (1 - shell) * w * 0.1, 0, panelWidth, panelHeight, unit * 0.03);
    ctx.fillStyle = "rgba(8,16,12,0.92)";
    ctx.fill();
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = `${accent}22`;
    ctx.fillRect(0, 0, panelWidth, unit * 0.07);
    ctx.fillStyle = `${accent}cc`;
    ctx.beginPath();
    ctx.arc(unit * 0.025, unit * 0.035, unit * 0.007, 0, Math.PI * 2);
    ctx.fill();
    const cards = [
      { x: 0.04, y: 0.17, w: 0.35, h: 0.3 },
      { x: 0.42, y: 0.17, w: 0.54, h: 0.3 },
      { x: 0.04, y: 0.52, w: 0.54, h: 0.4 },
      { x: 0.61, y: 0.52, w: 0.35, h: 0.4 },
    ];
    ctx.textAlign = "left";
    for (const [index, card] of cards.entries()) {
      const reveal = enter(0.14 + index * 0.12);
      const cardWidth = panelWidth * card.w;
      const cardHeight = panelHeight * card.h;
      const offsetX = (index % 2 === 0 ? -1 : 1) * (1 - reveal) * w * 0.16;
      const offsetY = (1 - reveal) * h * 0.08;
      ctx.globalAlpha = reveal;
      rounded(ctx, panelWidth * card.x + offsetX, panelHeight * card.y + offsetY, cardWidth, cardHeight, unit * 0.012);
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.stroke();
      ctx.fillStyle = `${accent}${index === 1 ? "cc" : "66"}`;
      ctx.fillRect(panelWidth * card.x + offsetX + unit * 0.018, panelHeight * card.y + offsetY + unit * 0.024, cardWidth * 0.35, unit * 0.012);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      for (let line = 0; line < 3; line += 1) {
        ctx.fillRect(panelWidth * card.x + offsetX + unit * 0.018, panelHeight * card.y + offsetY + unit * 0.055 + line * unit * 0.03, cardWidth * (0.68 - line * 0.12), unit * 0.007);
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${unit * 0.075}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f4fbf7";
    ctx.fillText(text.toUpperCase().slice(0, 20), w / 2, h * 0.19);
    ctx.font = `${unit * 0.02}px ${MONO}`;
    ctx.fillStyle = `${accent}cc`;
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.245);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "liquid-logo") {
    const merge = easeOut(clamp(progress / 0.55));
    const reveal = motionEase(options.ease, clamp((progress - 0.42) / 0.4));
    const cx = w / 2;
    const cy = h * 0.43;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalCompositeOperation = "lighter";
    for (let index = 0; index < 10; index += 1) {
      const angle = (index / 10) * Math.PI * 2 + time * 0.3;
      const radius = unit * (0.42 - merge * 0.27);
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const size = unit * (0.03 + hash(index) * 0.045) * (1 - merge * 0.35);
      const blob = ctx.createRadialGradient(x, y, 0, x, y, size);
      blob.addColorStop(0, "rgba(226,255,244,0.85)");
      blob.addColorStop(0.5, `${accent}88`);
      blob.addColorStop(1, "transparent");
      ctx.fillStyle = blob;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    const ring = ctx.createLinearGradient(-unit * 0.2, -unit * 0.2, unit * 0.2, unit * 0.2);
    ring.addColorStop(0, "#d9fff1");
    ring.addColorStop(0.45, accent);
    ring.addColorStop(1, "#6bb8ff");
    ctx.globalAlpha = merge * reveal;
    ctx.strokeStyle = ring;
    ctx.lineWidth = unit * 0.016;
    ctx.beginPath();
    ctx.arc(0, 0, unit * 0.155, -Math.PI * 0.55, Math.PI * (1.15 + merge * 0.5));
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const spacing = unit * 0.05 * (1 - reveal) + unit * 0.008;
    ctx.font = `800 ${unit * 0.1}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f5fffa";
    const glyphs = text.toUpperCase().slice(0, 16).split("");
    const widths = glyphs.map((glyph) => ctx.measureText(glyph).width + spacing);
    const total = widths.reduce((sum, width) => sum + width, 0) - spacing;
    let cursor = -total / 2;
    for (const [index, glyph] of glyphs.entries()) {
      ctx.globalAlpha = clamp((reveal - index * 0.025) / 0.4);
      ctx.fillText(glyph, cursor + widths[index]! / 2, unit * 0.23);
      cursor += widths[index]!;
    }
    ctx.globalAlpha = reveal;
    ctx.font = `${unit * 0.021}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), 0, unit * 0.34);
    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "product-reveal") {
    const enter = motionEase(options.ease, clamp(progress / 0.45));
    const exit = motionEase(options.ease, clamp((progress - 0.86) / 0.14));
    const cx = w / 2;
    const cy = h * 0.45;
    ctx.save();
    ctx.globalAlpha = 1 - exit;
    ctx.translate(cx, cy);
    ctx.rotate((1 - enter) * 0.18);
    const panelW = w * 0.58;
    const panelH = h * 0.42;
    ctx.shadowColor = `${accent}66`;
    ctx.shadowBlur = unit * 0.08;
    rounded(ctx, -panelW / 2, -panelH / 2, panelW, panelH, unit * 0.03);
    const panel = ctx.createLinearGradient(-panelW / 2, -panelH / 2, panelW / 2, panelH / 2);
    panel.addColorStop(0, "rgba(18,24,30,0.96)");
    panel.addColorStop(1, "rgba(6,9,13,0.96)");
    ctx.fillStyle = panel;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = Math.max(1, unit * 0.002);
    ctx.stroke();
    ctx.fillStyle = `${accent}22`;
    ctx.fillRect(-panelW / 2, -panelH / 2, panelW, unit * 0.08);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${unit * 0.09}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f4fbf5";
    ctx.fillText(text.toUpperCase().slice(0, 20), 0, 0);
    ctx.font = `${unit * 0.02}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), 0, unit * 0.08);
    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "app-showcase") {
    const enter = (delay: number) => motionEase(options.ease, clamp((progress - delay) / 0.3));
    const screens = [
      { x: 0.18, y: 0.2, w: 0.28, h: 0.55, delay: 0 },
      { x: 0.4, y: 0.15, w: 0.32, h: 0.65, delay: 0.12 },
      { x: 0.66, y: 0.22, w: 0.24, h: 0.5, delay: 0.24 },
    ];
    ctx.save();
    for (const screen of screens) {
      const reveal = enter(screen.delay);
      const px = w * screen.x;
      const py = h * screen.y + (1 - reveal) * h * 0.08;
      const pw = w * screen.w;
      const ph = h * screen.h;
      ctx.globalAlpha = reveal;
      rounded(ctx, px, py, pw, ph, unit * 0.02);
      ctx.fillStyle = "rgba(10,14,18,0.9)";
      ctx.fill();
      ctx.strokeStyle = `${accent}44`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = `${accent}22`;
      ctx.fillRect(px, py, pw, unit * 0.05);
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      for (let i = 0; i < 4; i += 1) {
        ctx.fillRect(px + unit * 0.02, py + unit * 0.08 + i * unit * 0.05, pw * 0.7, unit * 0.015);
      }
    }
    ctx.restore();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${unit * 0.08}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f4fbf5";
    ctx.fillText(text.toUpperCase().slice(0, 18), w / 2, h * 0.86);
    ctx.font = `${unit * 0.02}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.92);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "feature-presentation") {
    const enter = motionEase(options.ease, clamp(progress / 0.4));
    const zoom = 1 + enter * 0.08;
    const cx = w * 0.5;
    const cy = h * 0.45;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    const rw = w * 0.6;
    const rh = h * 0.38;
    rounded(ctx, -rw / 2, -rh / 2, rw, rh, unit * 0.03);
    ctx.fillStyle = "rgba(8,12,16,0.92)";
    ctx.fill();
    ctx.strokeStyle = `${accent}66`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = `${accent}33`;
    ctx.fillRect(-rw / 2, -rh / 2, rw * 0.4, rh);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${unit * 0.09}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f4fbf5";
    ctx.fillText(text.toUpperCase().slice(0, 18), 0, -unit * 0.02);
    ctx.font = `${unit * 0.02}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), 0, unit * 0.07);
    ctx.restore();
    ctx.textAlign = "center";
    ctx.font = `${unit * 0.022}px ${MONO}`;
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.fillText("FEATURE", w / 2, h * 0.12);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "matrix-intro") {
    const cell = unit * 0.038;
    const columns = Math.ceil(w / cell);
    ctx.font = `${cell * 0.92}px ${MONO}`;
    for (let column = 0; column < columns; column += 1) {
      const speed = 0.5 + hash(column) * 1.6;
      const head = ((time * speed + hash(column + 9) * 10) % 12) * (h / 9);
      for (let row = 0; row < 9; row += 1) {
        const y = head - row * cell * 1.15;
        if (y < -cell || y > h + cell) continue;
        const alpha = (1 - row / 9) * 0.55;
        ctx.fillStyle = `rgba(154,230,110,${alpha.toFixed(3)})`;
        ctx.fillText(MATRIX_GLYPHS[Math.floor(hash(column * 3 + row + Math.floor(time * 9)) * MATRIX_GLYPHS.length)] ?? "0", column * cell, y);
      }
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${unit * 0.13}px ${FONT}`;
    ctx.fillStyle = "#f2fff5";
    ctx.shadowColor = accent;
    ctx.shadowBlur = unit * 0.06;
    ctx.fillText(decodeTitle(text.toUpperCase(), progress, time), w / 2, h * 0.46);
    ctx.shadowBlur = 0;
    ctx.font = `${unit * 0.028}px ${MONO}`;
    ctx.fillStyle = `rgba(242,255,245,${clamp((progress - 0.5) / 0.3) * 0.75})`;
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.58);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "kinetic-title") {
    const enter = motionEase(options.ease, progress / 0.45);
    const exit = motionEase(options.ease, clamp((progress - 0.82) / 0.18));
    const offset = (1 - enter) * w * 0.7 + exit * w * 0.7;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    ctx.font = `800 ${unit * 0.2}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f4f6f2";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text.toUpperCase().slice(0, 18), w / 2 - offset, h * 0.4);
    ctx.font = `800 ${unit * 0.2}px ${primaryFont(options.font)}`;
    ctx.fillStyle = accent;
    ctx.fillText((sub || "MOTION").toUpperCase().slice(0, 18), w / 2 + offset, h * 0.6);
    ctx.fillStyle = accent;
    const bar = easeOut(clamp((progress - 0.3) / 0.4));
    ctx.fillRect(w / 2 - (w * 0.18 * bar) / 2, h * 0.51, w * 0.18 * bar, Math.max(2, unit * 0.006));
    ctx.restore();
    return;
  }

  if (preset === "lower-third") {
    const enter = motionEase(options.ease, progress / 0.35);
    const exit = motionEase(options.ease, clamp((progress - 0.84) / 0.16));
    const x = w * 0.07 - (1 - enter) * w * 0.5 - exit * w * 0.5;
    const y = h * 0.7;
    const plateW = Math.min(w * 0.62, unit * 1.5);
    const plateH = unit * 0.17;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = unit * 0.05;
    rounded(ctx, x, y, plateW, plateH, unit * 0.035);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.36)";
    ctx.lineWidth = Math.max(1, unit * 0.0022);
    ctx.stroke();
    rounded(ctx, x, y, unit * 0.012, plateH, unit * 0.006);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `600 ${unit * 0.05}px ${primaryFont(options.font)}`;
    ctx.fillText(text, x + unit * 0.045, y + plateH * 0.46);
    ctx.font = `${unit * 0.026}px ${MONO}`;
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.fillText(sub, x + unit * 0.045, y + plateH * 0.74);
    ctx.restore();
    return;
  }

  if (preset === "rgb-glitch") {
    const burst = Math.max(0, Math.sin(progress * 46)) * (progress < 0.9 ? 1 : 0);
    const shift = burst * unit * 0.016;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${unit * 0.15}px ${FONT}`;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "#ff2f6d";
    ctx.fillText(text.toUpperCase(), w / 2 - shift, h * 0.46);
    ctx.fillStyle = "#2fd9ff";
    ctx.fillText(text.toUpperCase(), w / 2 + shift, h * 0.46);
    ctx.restore();
    ctx.fillStyle = "#f6f8ff";
    ctx.fillText(text.toUpperCase(), w / 2, h * 0.46);
    for (let index = 0; index < 4; index += 1) {
      if (hash(index + Math.floor(progress * 24)) < 0.45) continue;
      const bandY = h * (0.3 + hash(index * 2 + 1) * 0.4);
      const bandH = unit * (0.006 + hash(index) * 0.02);
      ctx.fillStyle = "rgba(4,6,10,0.82)";
      ctx.fillRect(0, bandY, w, bandH);
      ctx.fillStyle = `${accent}66`;
      ctx.fillRect(0, bandY + bandH * 0.4, w, bandH * 0.2);
    }
    ctx.font = `${unit * 0.024}px ${MONO}`;
    ctx.fillStyle = `${accent}cc`;
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.62);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "light-sweep") {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const size = Math.min(unit * 0.2, (w * 0.82) / Math.max(1, text.length * 0.62));
    ctx.font = `800 ${size}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#11161d";
    ctx.fillText(text.toUpperCase(), w / 2, h * 0.47);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    const sweep = ((progress * 1.7) % 1) * (w * 1.4) - w * 0.2;
    const band = ctx.createLinearGradient(sweep - w * 0.16, 0, sweep + w * 0.16, 0);
    band.addColorStop(0, "transparent");
    band.addColorStop(0.45, `${accent}00`);
    band.addColorStop(0.5, accent);
    band.addColorStop(0.55, "#ffffff");
    band.addColorStop(0.6, accent);
    band.addColorStop(1, "transparent");
    ctx.fillStyle = band;
    ctx.fillRect(0, h * 0.25, w, h * 0.5);
    ctx.globalCompositeOperation = "destination-in";
    ctx.font = `800 ${size}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(text.toUpperCase(), w / 2, h * 0.47);
    ctx.restore();
    ctx.font = `${unit * 0.024}px ${MONO}`;
    ctx.fillStyle = "rgba(255,255,255,0.66)";
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.6);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "logo-reveal") {
    const enter = motionEase(options.ease, progress / 0.4);
    const exit = motionEase(options.ease, clamp((progress - 0.85) / 0.15));
    const alpha = 1 - exit;
    const cx = w / 2;
    const cy = h * 0.44;
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let ring = 0; ring < 3; ring += 1) {
      const radius = unit * (0.12 + ring * 0.052) * easeOut(clamp(enter - ring * 0.08));
      ctx.strokeStyle = `${accent}${ring === 0 ? "cc" : "55"}`;
      ctx.lineWidth = Math.max(1, unit * 0.0026);
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(1, radius), -Math.PI * 0.7, Math.PI * 1.45);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.moveTo(cx - unit * 0.24, cy);
    ctx.lineTo(cx + unit * 0.24, cy);
    ctx.stroke();
    const size = Math.min(unit * 0.13, (w * 0.8) / Math.max(1, text.length * 0.6));
    ctx.font = `700 ${size}px ${primaryFont(options.font)}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f4fff6";
    ctx.shadowColor = accent;
    ctx.shadowBlur = unit * 0.05 * easeOut(enter);
    ctx.globalAlpha = alpha * clamp(enter * 1.4 - 0.2);
    ctx.fillText(text.toUpperCase(), cx, cy);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = alpha * clamp((progress - 0.35) / 0.3);
    ctx.font = `${unit * 0.026}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), cx, cy + unit * 0.13);
    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "cinematic-title") {
    const enter = motionEase(options.ease, clamp(progress / 0.5));
    const exit = motionEase(options.ease, clamp((progress - 0.84) / 0.16));
    const bar = unit * 0.1;
    const track = 0.24 + easeOut(enter) * 0.18;
    const title = text.toUpperCase().slice(0, 22);
    const size = Math.min(unit * 0.165, (w * 0.82) / Math.max(1, title.length * (0.52 + track * 0.3)));
    ctx.save();
    ctx.globalAlpha = 1 - exit;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 ${size}px ${primaryFont(options.font)}`;
    const total = title.length * size * (0.58 + track * 0.32);
    const start = w / 2 - total / 2;
    ctx.fillStyle = "#f7f5ef";
    for (let index = 0; index < title.length; index += 1) {
      const char = title[index] ?? "";
      const settle = motionEase(options.ease, clamp(enter * 1.5 - index * 0.03));
      ctx.globalAlpha = (1 - exit) * settle;
      ctx.fillText(char, start + index * size * (0.58 + track * 0.32) + size * 0.3, h * 0.46 + (1 - settle) * unit * 0.04);
    }
    ctx.globalAlpha = 1 - exit;
    ctx.fillStyle = accent;
    const rule = easeOut(clamp((progress - 0.4) / 0.35));
    ctx.fillRect(w / 2 - (w * 0.12 * rule) / 2, h * 0.57, w * 0.12 * rule, Math.max(1, unit * 0.0022));
    ctx.font = `${unit * 0.023}px ${MONO}`;
    ctx.fillStyle = "rgba(247,245,239,0.72)";
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.63);
    ctx.fillStyle = "#04060a";
    ctx.fillRect(0, 0, w, bar);
    ctx.fillRect(0, h - bar, w, bar);
    ctx.strokeStyle = "rgba(247,245,239,0.16)";
    ctx.lineWidth = 1;
    ctx.strokeRect(w * 0.035, bar + h * 0.03, w * 0.93, h - bar * 2 - h * 0.06);
    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "audio-bars") {
    const bars = 42;
    const gap = w * 0.62 / bars;
    const base = h * 0.58;
    const enter = motionEase(options.ease, clamp(progress / 0.25));
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = `${unit * 0.022}px ${MONO}`;
    ctx.fillStyle = `${accent}cc`;
    ctx.fillText("AUDIO / 01", w * 0.09, h * 0.16);
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.fillText(`${Math.round(progress * seconds * 10) / 10}s`, w * 0.79, h * 0.16);
    for (let index = 0; index < bars; index += 1) {
      const shape = 0.25 + Math.abs(Math.sin(index * 0.7 + time * 2.6)) * 0.55 + hash(index * 3 + Math.floor(time * 8)) * 0.35;
      const height = Math.min(unit * 0.24, base * 0.3 * shape) * enter;
      const x = w * 0.19 + index * gap;
      const gradient = ctx.createLinearGradient(0, base - height, 0, base + height);
      gradient.addColorStop(0, accent);
      gradient.addColorStop(0.5, "rgba(255,255,255,0.85)");
      gradient.addColorStop(1, `${accent}22`);
      ctx.fillStyle = gradient;
      rounded(ctx, x, base - height, Math.max(2, gap * 0.44), height * 2, gap * 0.2);
      ctx.fill();
    }
    ctx.font = `600 ${unit * 0.07}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f5f8f4";
    ctx.fillText(text, w * 0.09, h * 0.77);
    ctx.font = `${unit * 0.024}px ${MONO}`;
    ctx.fillStyle = "rgba(245,248,244,0.6)";
    ctx.fillText(sub.toUpperCase(), w * 0.09, h * 0.83);
    ctx.restore();
    return;
  }

  if (preset === "product-intro") {
    const enter = motionEase(options.ease, clamp(progress / 0.5));
    const exit = motionEase(options.ease, clamp((progress - 0.86) / 0.14));
    ctx.save();
    ctx.translate(w / 2, h * 0.44);
    ctx.rotate(-0.07 + (1 - enter) * 0.16);
    ctx.scale(0.86 + enter * 0.14, 0.86 + enter * 0.14);
    const panelW = w * 0.5;
    const panelH = h * 0.46;
    rounded(ctx, -panelW / 2, -panelH / 2, panelW, panelH, unit * 0.035);
    const panel = ctx.createLinearGradient(-panelW / 2, -panelH / 2, panelW / 2, panelH / 2);
    panel.addColorStop(0, "rgba(18,24,30,0.96)");
    panel.addColorStop(1, "rgba(6,9,13,0.96)");
    ctx.fillStyle = panel;
    ctx.fill();
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = Math.max(1, unit * 0.0022);
    ctx.stroke();
    ctx.save();
    rounded(ctx, -panelW / 2, -panelH / 2, panelW, panelH, unit * 0.035);
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(-panelW / 2, -panelH / 2, panelW, panelH * 0.14);
    for (let row = 0; row < 4; row += 1) {
      ctx.fillStyle = row === 0 ? `${accent}44` : "rgba(255,255,255,0.08)";
      rounded(ctx, -panelW * 0.4, -panelH * 0.28 + row * panelH * 0.14, panelW * (0.3 + hash(row) * 0.35), panelH * 0.06, 6);
      ctx.fill();
    }
    ctx.strokeStyle = `${accent}aa`;
    ctx.lineWidth = Math.max(1.4, unit * 0.003);
    ctx.beginPath();
    for (let index = 0; index <= 24; index += 1) {
      const x = -panelW * 0.38 + (panelW * 0.76 * index) / 24;
      const y = panelH * 0.18 + Math.sin(index * 0.7 + progress * 7) * panelH * 0.05 + hash(index) * panelH * 0.04;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    const sweep = ((progress * 1.4) % 1) * panelW * 1.6 - panelW * 0.8;
    const light = ctx.createLinearGradient(-panelW / 2 + sweep, 0, -panelW / 2 + sweep + panelW * 0.25, panelH);
    light.addColorStop(0, "transparent");
    light.addColorStop(0.5, "rgba(255,255,255,0.18)");
    light.addColorStop(1, "transparent");
    ctx.fillStyle = light;
    ctx.fillRect(-panelW / 2, -panelH / 2, panelW, panelH);
    ctx.restore();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 1 - exit;
    ctx.textAlign = "center";
    ctx.font = `600 ${unit * 0.06}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f4f7f3";
    ctx.fillText(text, w / 2, h * 0.8);
    ctx.font = `${unit * 0.023}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.865);
    ctx.restore();
    return;
  }

  if (preset === "animated-captions") {
    const words = text.split(/\s+/).filter(Boolean).slice(0, 14);
    const spoken = clamp((progress - 0.08) / 0.78);
    const active = Math.min(words.length - 1, Math.floor(spoken * words.length));
    const enter = motionEase(options.ease, clamp(progress / 0.18));
    const exit = motionEase(options.ease, clamp((progress - 0.88) / 0.12));
    const font = primaryFont(options.font);
    const size = Math.min(unit * 0.055, (w * 0.82) / Math.max(6, text.length * 0.48));
    ctx.save();
    ctx.globalAlpha = 1 - exit;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `${unit * 0.021}px ${MONO}`;
    ctx.fillStyle = `${accent}cc`;
    ctx.fillText("CAPTIONS / LIVE", w * 0.08, h * 0.16);
    ctx.fillStyle = "rgba(255,255,255,0.38)";
    ctx.fillText(`${String(active + 1).padStart(2, "0")} / ${String(words.length).padStart(2, "0")}`, w * 0.78, h * 0.16);
    ctx.font = `600 ${size}px ${font}`;
    const space = size * 0.34;
    const widths = words.map((word) => ctx.measureText(word).width);
    const total = widths.reduce((sum, width) => sum + width, 0) + space * Math.max(0, words.length - 1);
    const scale = Math.min(1, (w * 0.8) / Math.max(1, total));
    const baseX = w / 2 - (total * scale) / 2;
    const baseY = h * 0.72 + (1 - enter) * unit * 0.04;
    const plateW = Math.min(w * 0.88, total * scale + unit * 0.14);
    const plateH = size * 1.9;
    rounded(ctx, w / 2 - plateW / 2, baseY - plateH / 2, plateW, plateH, unit * 0.028);
    ctx.fillStyle = "rgba(4,7,8,0.62)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = Math.max(1, unit * 0.0018);
    ctx.stroke();
    let cursor = baseX;
    for (let index = 0; index < words.length; index += 1) {
      const word = words[index] ?? "";
      const wordWidth = (widths[index] ?? 0) * scale;
      const revealed = spoken * words.length > index;
      if (revealed) {
        ctx.globalAlpha = (1 - exit) * (index === active ? 1 : 0.72);
        ctx.fillStyle = index === active ? accent : "#f4f7f2";
        ctx.fillText(word, cursor, baseY + (1 - enter) * unit * 0.02);
      }
      cursor += wordWidth + space * scale;
    }
    ctx.globalAlpha = (1 - exit) * 0.85;
    ctx.font = `${unit * 0.023}px ${MONO}`;
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.68)";
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.86);
    ctx.restore();
    return;
  }

  if (preset === "particle-field") {
    const count = 96;
    const enter = motionEase(options.ease, clamp(progress / 0.3));
    const exit = motionEase(options.ease, clamp((progress - 0.86) / 0.14));
    const points = Array.from({ length: count }, (_, index) => {
      const baseX = hash(index * 3.1) * w;
      const baseY = hash(index * 7.7 + 2) * h;
      const drift = Math.sin(time * 0.5 + hash(index) * 6.28) * unit * 0.05;
      return {
        x: baseX + Math.cos(time * 0.35 + index) * unit * 0.03 + drift * 0.4,
        y: baseY + Math.sin(time * 0.42 + index * 1.3) * unit * 0.04,
        depth: hash(index * 11.3),
      };
    });
    ctx.save();
    ctx.globalAlpha = 1 - exit;
    for (let a = 0; a < points.length; a += 1) {
      const first = points[a];
      if (!first) continue;
      for (let b = a + 1; b < points.length; b += 1) {
        const second = points[b];
        if (!second) continue;
        const distance = Math.hypot(first.x - second.x, first.y - second.y);
        if (distance > unit * 0.16) continue;
        ctx.strokeStyle = `${accent}${Math.round((1 - distance / (unit * 0.16)) * 26).toString(16).padStart(2, "0")}`;
        ctx.lineWidth = Math.max(0.6, unit * 0.0014);
        ctx.beginPath();
        ctx.moveTo(first.x, first.y);
        ctx.lineTo(second.x, second.y);
        ctx.stroke();
      }
    }
    for (const point of points) {
      const radius = Math.max(1, unit * (0.0025 + point.depth * 0.004)) * (0.6 + enter * 0.4);
      ctx.fillStyle = point.depth > 0.82 ? `${accent}dd` : "rgba(238,247,240,0.55)";
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${unit * 0.11}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f4f8f2";
    ctx.shadowColor = accent;
    ctx.shadowBlur = unit * 0.05;
    ctx.fillText(text.toUpperCase(), w / 2, h * 0.46);
    ctx.shadowBlur = 0;
    ctx.font = `${unit * 0.024}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), w / 2, h * 0.58);
    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  if (preset === "liquid-transition") {
    const wipe = easeOut(clamp(progress / 0.66));
    const edge = w * (0.98 - wipe * 1.12);
    const centreX = w * 0.5;
    const centreY = h * 0.46;
    const wave = (y: number) => Math.sin(y * 0.014 + time * 2.4) * w * 0.018 + Math.sin(y * 0.033 - time * 1.3) * w * 0.006;

    // Incoming scene: what the transition reveals. It settles before the wipe
    // finishes, so the last frame is a composition rather than an empty wipe.
    const incoming = ctx.createLinearGradient(0, 0, w, h);
    incoming.addColorStop(0, "#071018");
    incoming.addColorStop(0.55, "#0b1a16");
    incoming.addColorStop(1, "#04080a");
    ctx.fillStyle = incoming;
    ctx.fillRect(0, 0, w, h);
    const aura = ctx.createRadialGradient(centreX, centreY, 0, centreX, centreY, unit * 0.55);
    aura.addColorStop(0, `${accent}38`);
    aura.addColorStop(0.5, `${accent}0f`);
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${unit * 0.13}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f3fbf5";
    ctx.fillText(text.toUpperCase().slice(0, 22), centreX, centreY);
    ctx.font = `${unit * 0.024}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), centreX, centreY + unit * 0.115);

    // Outgoing scene: a darker plate with its own label, clipped to a moving
    // liquid edge. The same path is stroked twice for a bright rim and an inner
    // shadow, which is what sells the thickness.
    const platePath = () => {
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.lineTo(edge + wave(0), -10);
      for (let y = 0; y <= h + 10; y += 9) ctx.lineTo(edge + wave(y), y);
      ctx.lineTo(-10, h + 10);
      ctx.closePath();
    };
    const outgoing = ctx.createLinearGradient(0, 0, w * 0.7, h);
    outgoing.addColorStop(0, "#0d141b");
    outgoing.addColorStop(0.55, "#0a1015");
    outgoing.addColorStop(1, "#05080b");
    ctx.save();
    platePath();
    ctx.fillStyle = outgoing;
    ctx.fill();
    ctx.clip();
    ctx.textAlign = "right";
    ctx.font = `700 ${unit * 0.09}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "rgba(244,248,245,0.9)";
    const outgoingText = sub ? sub.toUpperCase() : "SCENE 01";
    ctx.fillText(outgoingText.slice(0, 18), edge - unit * 0.06, centreY);
    ctx.font = `${unit * 0.02}px ${MONO}`;
    ctx.fillStyle = `${accent}66`;
    ctx.fillText("→ " + String(Math.round(progress * 100)).padStart(3, "0"), edge - unit * 0.06, centreY + unit * 0.08);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(edge + wave(0), -10);
    for (let y = 0; y <= h + 10; y += 9) ctx.lineTo(edge + wave(y), y);
    ctx.strokeStyle = `${accent}dd`;
    ctx.lineWidth = Math.max(1.5, unit * 0.004);
    ctx.shadowColor = accent;
    ctx.shadowBlur = unit * 0.04;
    ctx.stroke();
    ctx.shadowBlur = 0;
    for (let drop = 0; drop < 9; drop += 1) {
      const dropY = hash(drop * 5.1) * h;
      const size = unit * (0.008 + hash(drop * 2.3) * 0.016) * (0.4 + wipe * 0.6);
      const dropX = edge + wave(dropY) + (hash(drop * 8.7) - 0.5) * unit * 0.09;
      ctx.fillStyle = `rgba(255,255,255,${0.2 + hash(drop) * 0.35})`;
      ctx.beginPath();
      ctx.ellipse(dropX, dropY, size * 0.62, size, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (preset === "audio-radial") {
    const bars = 72;
    const cx = w / 2;
    const cy = h * 0.46;
    const inner = unit * 0.155;
    const max = unit * 0.17;
    const enter = motionEase(options.ease, clamp(progress / 0.24));
    const exit = motionEase(options.ease, clamp((progress - 0.88) / 0.12));
    const alpha = 1 - exit;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 2);
    for (let index = 0; index < bars; index += 1) {
      const angle = (index / bars) * Math.PI * 2;
      const shape =
        0.28 +
        Math.abs(Math.sin(index * 0.52 + time * 2.1)) * 0.46 +
        hash(index * 4.7 + Math.floor(time * 9)) * 0.26;
      const height = max * shape * enter;
      const width = Math.max(1.6, unit * 0.0075);
      const gradient = ctx.createLinearGradient(0, -inner, 0, -inner - max);
      gradient.addColorStop(0, `${accent}44`);
      gradient.addColorStop(0.6, accent);
      gradient.addColorStop(1, "rgba(255,255,255,0.9)");
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = gradient;
      rounded(ctx, -width / 2, -inner - height, width, height + width, width / 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = Math.max(1, unit * 0.0025);
    ctx.beginPath();
    ctx.arc(0, 0, inner, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.arc(0, 0, inner + max + unit * 0.012, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(Math.PI / 2);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${Math.min(unit * 0.075, (inner * 1.4) / Math.max(3, text.length * 0.56))}px ${primaryFont(options.font)}`;
    ctx.fillStyle = "#f4fbf5";
    ctx.shadowColor = accent;
    ctx.shadowBlur = unit * 0.05 * enter;
    ctx.fillText(text.toUpperCase(), 0, -unit * 0.012);
    ctx.shadowBlur = 0;
    ctx.font = `${unit * 0.021}px ${MONO}`;
    ctx.fillStyle = `${accent}dd`;
    ctx.fillText(sub.toUpperCase(), 0, unit * 0.045);
    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  // pixel-dissolve
  const cols = 32;
  const rows = Math.round((cols * h) / w);
  const cellW = w / cols;
  const cellH = h / rows;
  ctx.save();
  ctx.globalAlpha = clamp((progress - 0.25) / 0.6);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 ${unit * 0.16}px ${FONT}`;
  ctx.fillStyle = "#f7f8ff";
  ctx.fillText(text.toUpperCase(), w / 2, h * 0.48);
  ctx.font = `${unit * 0.026}px ${MONO}`;
  ctx.fillStyle = accent;
  ctx.fillText(sub.toUpperCase(), w / 2, h * 0.62);
  ctx.restore();

  const reveal = clamp((progress - 0.05) / 0.7);
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < cols; column += 1) {
      const threshold = hash(column * 17 + row * 31);
      if (reveal > threshold) continue;
      ctx.fillStyle = hash(column + row) > 0.8 ? `${accent}40` : "rgba(5,7,10,0.94)";
      ctx.fillRect(column * cellW, row * cellH, cellW + 0.5, cellH + 0.5);
    }
  }
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  // Give the browser time to start the download before releasing the URL.
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 102.4) / 10} kB`;
  return `${Math.round(bytes / 104857.6) / 10} MB`;
}

/** Decode the exported PNG before offering it: a non-empty file is not proof. */
function validatePng(blob: Blob): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      const valid = image.naturalWidth > 0 && image.naturalHeight > 0;
      URL.revokeObjectURL(url);
      resolve(valid ? { width: image.naturalWidth, height: image.naturalHeight } : null);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    image.src = url;
  });
}

/** Read the EBML header and video track without loading a blob URL into a video element. */
async function validateWebm(blob: Blob): Promise<WebmMetadata | null> {
  if (blob.size < 1_000) return null;
  const buffer = await blob.arrayBuffer();
  const metadata = parseWebmMetadata(buffer);
  if (!metadata) {
    const header = [...new Uint8Array(buffer.slice(0, 16))]
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join(" ");
    console.warn(`DevDocX WebM: metadata not found (${blob.size} bytes; header ${header}).`);
  }
  return metadata;
}

export function VideoLab() {
  const { locale } = useI18n();
  const [options, setOptions] = useState<Options>({
    preset: "matrix-intro",
    text: "DEVDOCX",
    sub: "creative library",
    accent: "#9ae66e",
    seconds: 4.2,
    ratio: "16:9",
    font: "sans",
    ease: "smooth",
    scale: 1,
  });
  const [playing, setPlaying] = useState(false);
  const [displayTime, setDisplayTime] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [presets, setPresets] = useState<MotionPreset[]>([]);
  const [presetName, setPresetName] = useState("");
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);
  const playingRef = useRef(false);
  const optionsRef = useRef(options);

  const ratio = useMemo(
    () => MOTION_RATIOS.find((entry) => entry.id === options.ratio) ?? MOTION_RATIOS[0]!,
    [options.ratio],
  );

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  useEffect(() => {
    saveStudioSelection(`video:${options.preset}`, {
      preset: options.preset,
      text: options.text,
      sub: options.sub,
      accent: options.accent,
      seconds: options.seconds,
      ratio: options.ratio,
      font: options.font,
      ease: options.ease,
      scale: options.scale,
    });
  }, [options]);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("preset");
    if (!requested) return;
    const match = MOTION_PRESETS.find((entry) => entry.id === requested);
    if (!match) return;
    const frame = requestAnimationFrame(() =>
      setOptions((current) => ({ ...current, preset: match.id, seconds: match.duration })),
    );
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    // Defer one frame: reading storage is an external system, and a
    // synchronous setState inside the effect forces a cascading render.
    const frame = requestAnimationFrame(() => setPresets(readVideoPresets()));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    canvas.width = Math.round(ratio.width * options.scale);
    canvas.height = Math.round(ratio.height * options.scale);
    drawMotion(context, canvas.width, canvas.height, optionsRef.current, timeRef.current / optionsRef.current.seconds);
  }, [ratio, options]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let frame = 0;
    let last = performance.now();
    let accumulator = 0;

    const loop = (now: number) => {
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (playingRef.current) {
        timeRef.current += delta;
        if (timeRef.current >= optionsRef.current.seconds) {
          timeRef.current = 0;
        }
        drawMotion(context, canvas.width, canvas.height, optionsRef.current, timeRef.current / optionsRef.current.seconds);
      }
      accumulator += delta;
      if (accumulator > 0.08) {
        accumulator = 0;
        setDisplayTime(timeRef.current);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  function update<K extends keyof Options>(key: K, value: Options[K]) {
    setOptions((current) => ({ ...current, [key]: value }));
  }

  function seek(value: number) {
    timeRef.current = value;
    setDisplayTime(value);
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context) drawMotion(context, canvas.width, canvas.height, optionsRef.current, value / options.seconds);
  }

  function togglePlay() {
    playingRef.current = !playingRef.current;
    setPlaying(playingRef.current);
  }

  function restart() {
    seek(0);
    playingRef.current = true;
    setPlaying(true);
  }

  function exportPng() {
    canvasRef.current?.toBlob(async (blob) => {
      if (!blob) {
        setStatus(locale === "en" ? "The PNG could not be created. Nothing was downloaded." : "Não foi possível criar o PNG. Nada foi descarregado.");
        return;
      }
      const dimensions = await validatePng(blob);
      if (!dimensions) {
        setStatus(locale === "en" ? "PNG validation failed. Nothing was downloaded." : "A validação do PNG falhou. Nada foi descarregado.");
        return;
      }
      download(blob, `devdocx-${options.preset}-${Math.round(displayTime * 100) / 100}s.png`);
      setStatus(
        locale === "en"
          ? `PNG validated: ${dimensions.width}×${dimensions.height}, ${formatBytes(blob.size)}.`
          : `PNG validado: ${dimensions.width}×${dimensions.height}, ${formatBytes(blob.size)}.`,
      );
    }, "image/png");
  }

  function exportWebm() {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      setStatus(locale === "en" ? "This browser cannot record the canvas. Export a PNG frame instead." : "Este browser não permite gravar o canvas. Exporta um frame PNG.");
      return;
    }
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((type) => MediaRecorder.isTypeSupported(type));
    if (!mime) {
      setStatus(locale === "en" ? "WebM is not supported here. Export a PNG frame instead." : "WebM não é suportado aqui. Exporta um frame PNG.");
      return;
    }
    try {
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        setStatus(locale === "en" ? "Checking the exported WebM…" : "A validar o WebM exportado…");
        const metadata = await validateWebm(blob);
        setRecording(false);
        if (!metadata) {
          setStatus(locale === "en" ? "WebM validation failed. Nothing was downloaded. Try PNG export." : "A validação do WebM falhou. Nada foi descarregado. Tenta exportar PNG.");
          return;
        }
        download(blob, `devdocx-${options.preset}.webm`);
        const length = metadata.durationKnown
          ? `${metadata.duration.toFixed(1)} s`
          : locale === "en" ? "streaming duration" : "duração em streaming";
        setStatus(
          locale === "en"
            ? `WebM validated: ${metadata.width}×${metadata.height}, ${length}, ${formatBytes(blob.size)}.`
            : `WebM validado: ${metadata.width}×${metadata.height}, ${length}, ${formatBytes(blob.size)}.`,
        );
      };
      timeRef.current = 0;
      setDisplayTime(0);
      playingRef.current = true;
      setPlaying(true);
      setRecording(true);
      setStatus(locale === "en" ? "Recording in real time…" : "A gravar em tempo real…");
      recorder.start();
      window.setTimeout(() => {
        playingRef.current = false;
        setPlaying(false);
        recorder.stop();
      }, options.seconds * 1000 + 180);
    } catch {
      setStatus(locale === "en" ? "The recording could not start. Try PNG export." : "A gravação não arrancou. Tenta a exportação PNG.");
      setRecording(false);
    }
  }

  async function copyPrompt() {
    const prompt = motionPrompt({ ...options, locale });
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function persist() {
    if (!presetName.trim()) return;
    setPresets(
      saveVideoPreset({
        preset: options.preset,
        name: presetName.trim(),
        text: options.text,
        sub: options.sub,
        accent: options.accent,
        seconds: options.seconds,
        ratio: options.ratio,
        font: options.font,
        ease: options.ease,
        scale: options.scale,
      }),
    );
    setPresetName("");
    setStatus(locale === "en" ? "Preset saved in this browser." : "Preset guardado neste browser.");
  }

  return (
    <div className="video-lab">
      <div className="video-lab__stage-col">
        <div className="video-lab__stage" data-ratio={options.ratio}>
          <canvas ref={canvasRef} className="video-lab__canvas" role="img" aria-label={`${options.text} — ${options.preset}`} />
          <span className="video-lab__frame" aria-hidden="true" />
        </div>
        <div className="video-lab__transport">
          <button type="button" onClick={togglePlay} className="video-lab__primary">
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? (locale === "en" ? "Pause" : "Pausar") : locale === "en" ? "Play" : "Reproduzir"}
          </button>
          <button type="button" onClick={restart} className="video-lab__ghost">
            <RotateCcw size={13} /> {locale === "en" ? "Restart" : "Reiniciar"}
          </button>
          <label className="video-lab__timeline">
            <span className="sr-only">{locale === "en" ? "Timeline" : "Linha temporal"}</span>
            <input
              type="range"
              min={0}
              max={options.seconds}
              step={0.05}
              value={Math.min(displayTime, options.seconds)}
              onChange={(event) => seek(Number(event.target.value))}
            />
            <output>
              {displayTime.toFixed(2)}s / {options.seconds.toFixed(1)}s
            </output>
          </label>
        </div>
      </div>

      <aside className="video-lab__panel">
        <section>
          <p className="video-lab__label">{locale === "en" ? "Preset" : "Preset"}</p>
          <div className="video-lab__presets" role="tablist" aria-label={locale === "en" ? "Motion presets" : "Presets de movimento"}>
            {MOTION_PRESETS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={options.preset === entry.id}
                className={options.preset === entry.id ? "is-active" : ""}
                onClick={() => {
                  update("preset", entry.id);
                  update("seconds", entry.duration);
                  seek(0);
                }}
              >
                <strong>{locale === "en" ? entry.en : entry.pt}</strong>
                <span>{locale === "en" ? entry.hintEn : entry.hintPt}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <p className="video-lab__label">{locale === "en" ? "Text" : "Texto"}</p>
          <label className="video-lab__field">
            <span>{locale === "en" ? "Main" : "Principal"}</span>
            <input value={options.text} maxLength={24} onChange={(event) => update("text", event.target.value)} />
          </label>
          <label className="video-lab__field">
            <span>{locale === "en" ? "Secondary" : "Secundário"}</span>
            <input value={options.sub} maxLength={42} onChange={(event) => update("sub", event.target.value)} />
          </label>
          <div className="video-lab__row">
            <label className="video-lab__field">
              <span>{locale === "en" ? "Accent" : "Destaque"}</span>
              <input type="color" value={options.accent} onChange={(event) => update("accent", event.target.value)} />
            </label>
            <label className="video-lab__field">
              <span>{locale === "en" ? "Duration" : "Duração"} <strong>{options.seconds.toFixed(1)}s</strong></span>
              <input
                type="range"
                min={1.5}
                max={8}
                step={0.2}
                value={options.seconds}
                onChange={(event) => {
                  update("seconds", Number(event.target.value));
                  if (timeRef.current > Number(event.target.value)) seek(0);
                }}
              />
            </label>
          </div>
          <div className="video-lab__ratios" role="group" aria-label={locale === "en" ? "Aspect ratio" : "Proporção"}>
            {MOTION_RATIOS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={options.ratio === entry.id}
                className={options.ratio === entry.id ? "is-active" : ""}
                onClick={() => {
                  update("ratio", entry.id);
                  seek(0);
                }}
              >
                {entry.id}
              </button>
            ))}
          </div>
          <div className="video-lab__row">
            <label className="video-lab__field">
              <span>{locale === "en" ? "Typeface" : "Tipografia"}</span>
              <select value={options.font} onChange={(event) => update("font", event.target.value as MotionFont)}>
                {MOTION_FONTS.map((entry) => (
                  <option key={entry.id} value={entry.id}>{locale === "en" ? entry.en : entry.pt}</option>
                ))}
              </select>
            </label>
            <label className="video-lab__field">
              <span>{locale === "en" ? "Easing" : "Easing"}</span>
              <select value={options.ease} onChange={(event) => update("ease", event.target.value as MotionEase)}>
                {MOTION_EASES.map((entry) => (
                  <option key={entry.id} value={entry.id}>{locale === "en" ? entry.en : entry.pt}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="video-lab__row">
            <label className="video-lab__field">
              <span>{locale === "en" ? "Export scale" : "Escala de exportação"}</span>
              <select value={options.scale} onChange={(event) => { update("scale", Number(event.target.value)); seek(0); }}>
                <option value={1}>1× · {ratio.width}×{ratio.height}</option>
                <option value={1.5}>1.5× · {Math.round(ratio.width * 1.5)}×{Math.round(ratio.height * 1.5)}</option>
              </select>
            </label>
          </div>
        </section>

        <section>
          <p className="video-lab__label">{locale === "en" ? "Export" : "Exportar"}</p>
          <div className="video-lab__actions">
            <button type="button" onClick={exportPng}>
              <ImageIcon size={13} /> PNG
            </button>
            <button type="button" onClick={exportWebm} disabled={recording}>
              <Video size={13} /> {recording ? (locale === "en" ? "Recording…" : "A gravar…") : "WebM"}
            </button>
            <button type="button" onClick={copyPrompt}>
              {copied ? <Check size={13} /> : <Clipboard size={13} />} {locale === "en" ? "Prompt" : "Prompt"}
            </button>
            <SavedButton
              itemRef={`video:${options.preset}` as SavedRef}
              name={MOTION_PRESETS.find((entry) => entry.id === options.preset)?.[locale] ?? options.preset}
              compact
            />
          </div>
          <p className="video-lab__note">
            {locale === "en"
              ? "WebM is recorded from the canvas in real time when the browser supports MediaRecorder. PNG is the current frame. GIF is not implemented."
              : "O WebM é gravado do canvas em tempo real quando o browser suporta MediaRecorder. O PNG é o frame atual. GIF não está implementado."}
          </p>
        </section>

        <section>
          <p className="video-lab__label">{locale === "en" ? "Saved presets" : "Presets guardados"}</p>
          <div className="video-lab__save">
            <input
              value={presetName}
              onChange={(event) => setPresetName(event.target.value)}
              placeholder={locale === "en" ? "Name" : "Nome"}
              aria-label={locale === "en" ? "Preset name" : "Nome do preset"}
              maxLength={60}
            />
            <button type="button" onClick={persist}>
              <Save size={13} /> {locale === "en" ? "Save" : "Guardar"}
            </button>
          </div>
          {presets.length > 0 && (
            <ul className="video-lab__saved">
              {presets.map((preset) => (
                <li key={preset.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOptions({
                        preset: preset.preset,
                        text: preset.text,
                        sub: preset.sub,
                        accent: preset.accent,
                        seconds: preset.seconds,
                        ratio: preset.ratio,
                        font: preset.font ?? "sans",
                        ease: preset.ease ?? "smooth",
                        scale: preset.scale ?? 1,
                      });
                      seek(0);
                    }}
                  >
                    <strong>{preset.name}</strong>
                    <span>{preset.ratio} · {preset.seconds}s</span>
                  </button>
                  <button type="button" aria-label={locale === "en" ? "Delete" : "Eliminar"} onClick={() => setPresets(deleteVideoPreset(preset.id))}>
                    <Trash2 size={12} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <p className="video-lab__label">{locale === "en" ? "Reproduce it" : "Reproduzir isto"}</p>
          <p className="video-lab__note">{motionRecipe(options.preset, locale)}</p>
          {status && <p className="video-lab__status" role="status">{status}</p>}
          <Link href="/prompts" className="video-lab__link">
            <Download size={12} /> {locale === "en" ? "Prompts for video and motion" : "Prompts para vídeo e motion"}
          </Link>
        </section>
      </aside>
    </div>
  );
}
