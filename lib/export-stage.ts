"use client";

/**
 * Export pipeline for a canvas stage.
 *
 * - PNG renders at the requested size. A WebGL stage re-renders real pixels;
 *   a Canvas 2D stage is cover-cropped into the target frame.
 * - WebM records that same composition in real time at the requested size, so
 *   resolution and aspect are real. It is a recording, not a deterministic
 *   re-render: the interface never claims otherwise.
 * - Every file is validated before it is offered: dimensions are decoded, and
 *   the EBML metadata of a WebM is parsed with `lib/webm.ts`.
 */

import { parseWebmMetadata, type WebmMetadata } from "@/lib/webm";
import {
  beginStageRecording,
  captureStageCanvas,
  endStageRecording,
  hasStageRenderer,
  renderStageFrame,
} from "@/lib/stage-capture";

export type ExportSizeId = "stage" | "720p" | "1080p" | "square" | "portrait";

export type ExportSize = {
  id: ExportSizeId;
  width: number | null;
  height: number | null;
  label: string;
  hint: string;
};

export const EXPORT_SIZES: ExportSize[] = [
  { id: "stage", width: null, height: null, label: "Palco", hint: "Resolução nativa do palco" },
  { id: "720p", width: 1280, height: 720, label: "1280 × 720", hint: "16:9" },
  { id: "1080p", width: 1920, height: 1080, label: "1920 × 1080", hint: "16:9" },
  { id: "square", width: 1080, height: 1080, label: "1080 × 1080", hint: "1:1" },
  { id: "portrait", width: 1080, height: 1350, label: "1080 × 1350", hint: "4:5" },
];

export type ExportDuration = { id: string; ms: number | null; pt: string; en: string };

export const EXPORT_DURATIONS: ExportDuration[] = [
  { id: "3s", ms: 3_000, pt: "3 segundos", en: "3 seconds" },
  { id: "5s", ms: 5_000, pt: "5 segundos", en: "5 seconds" },
  { id: "8s", ms: 8_000, pt: "8 segundos", en: "8 seconds" },
  { id: "loop", ms: null, pt: "Contínuo (parar à mão)", en: "Continuous (stop manually)" },
];

/**
 * Export limits: a fixed frame is decoded and copied, so its memory is bounded.
 * A continuous recording is stopped automatically at one minute so a forgotten
 * tab cannot grow without limit.
 */
export const EXPORT_MAX_PIXELS = 2_400_000;
export const EXPORT_MAX_CONTINUOUS_MS = 60_000;

/** Preserves the aspect ratio while staying inside the memory budget. */
export function clampExportSize(width: number, height: number): { width: number; height: number } {
  const safeWidth = Math.max(64, Math.round(width));
  const safeHeight = Math.max(64, Math.round(height));
  const pixels = safeWidth * safeHeight;
  if (pixels <= EXPORT_MAX_PIXELS) return { width: safeWidth, height: safeHeight };
  const scale = Math.sqrt(EXPORT_MAX_PIXELS / pixels);
  // Floor, never round up: the result must stay inside the stated budget.
  return { width: Math.max(64, Math.floor(safeWidth * scale)), height: Math.max(64, Math.floor(safeHeight * scale)) };
}

/** Resolves an export choice against the live stage size. */
export function resolveExportSize(
  choice: ExportSizeId,
  stageWidth: number,
  stageHeight: number,
): { width: number; height: number } {
  const size = EXPORT_SIZES.find((entry) => entry.id === choice) ?? EXPORT_SIZES[0]!;
  const clamped = clampExportSize(
    size.width ?? Math.max(64, Math.round(stageWidth)),
    size.height ?? Math.max(64, Math.round(stageHeight)),
  );
  // Even dimensions keep video encoders and cover math predictable.
  return { width: clamped.width - (clamped.width % 2), height: clamped.height - (clamped.height % 2) };
}

/** Cover-fit rectangle: fills the target, crops the overflow, never distorts. */
export function coverRect(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
): { x: number; y: number; width: number; height: number } {
  const safeSourceWidth = Math.max(1, sourceWidth);
  const safeSourceHeight = Math.max(1, sourceHeight);
  const scale = Math.max(targetWidth / safeSourceWidth, targetHeight / safeSourceHeight);
  const width = safeSourceWidth * scale;
  const height = safeSourceHeight * scale;
  return {
    x: (targetWidth - width) / 2,
    y: (targetHeight - height) / 2,
    width,
    height,
  };
}

export function exportFileName(demo: string, variant: string, extension: string, stamp = new Date()): string {
  const safeDemo = demo.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "stage";
  const safeVariant = variant.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "export";
  const date = stamp.toISOString().slice(0, 10);
  return `devdocx-${safeDemo}-${safeVariant}-${date}.${extension.replace(/^\./, "")}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  // Give the browser time to start the download before releasing the URL.
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function downloadText(text: string, filename: string, type = "text/plain;charset=utf-8") {
  downloadBlob(new Blob([text], { type }), filename);
}

/** Decode the PNG before offering it: a non-empty file is not proof. */
export function validatePngBlob(blob: Blob): Promise<{ width: number; height: number } | null> {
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

export async function validateWebmBlob(blob: Blob): Promise<WebmMetadata | null> {
  if (blob.size < 1_000) return null;
  const buffer = await blob.arrayBuffer();
  return parseWebmMetadata(buffer);
}

export type PngResult = {
  blob: Blob;
  width: number;
  height: number;
  bytes: number;
  /** True when the stage re-rendered at the exact size instead of scaling a bitmap. */
  exact: boolean;
};

export async function exportStagePng(
  canvas: HTMLCanvasElement,
  target: { width: number; height: number },
): Promise<PngResult | null> {
  const blob = await captureStageCanvas(canvas, target.width, target.height);
  if (!blob) return null;
  const dimensions = await validatePngBlob(blob);
  if (!dimensions) return null;
  return {
    blob,
    width: dimensions.width,
    height: dimensions.height,
    bytes: blob.size,
    exact: dimensions.width === target.width && dimensions.height === target.height,
  };
}

export type RecordedStage = {
  blob: Blob;
  metadata: WebmMetadata;
  bytes: number;
  requestedMs: number | null;
};

export type StageRecording = {
  stop: () => void;
  /** Resolves with the validated file, or null when nothing usable was produced. */
  done: Promise<RecordedStage | null>;
};

/**
 * Records a cover-composed copy of the stage. A WebGL stage is driven frame by
 * frame so its drawing buffer is copied while still valid; other canvases are
 * copied as they are. A file whose frames are all the empty background colour
 * is rejected instead of offered as a valid recording.
 */
export function recordStageCanvas(
  canvas: HTMLCanvasElement,
  options: { width: number; height: number; fps?: number; durationMs: number | null },
): StageRecording | null {
  if (typeof MediaRecorder === "undefined" || typeof canvas.captureStream !== "function") return null;
  const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((type) =>
    MediaRecorder.isTypeSupported(type),
  );
  if (!mime) return null;

  const width = options.width - (options.width % 2);
  const height = options.height - (options.height % 2);
  const fps = options.fps ?? 30;
  const composition = document.createElement("canvas");
  composition.width = width;
  composition.height = height;
  const context = composition.getContext("2d");
  if (!context) return null;
  context.fillStyle = "#05070a";
  context.fillRect(0, 0, width, height);

  let frame = 0;
  let stopped = false;
  let contentSeen = false;
  let paints = 0;

  // A uniform dark frame is what a cleared WebGL buffer looks like. Sampling a
  // small copy catches that instead of shipping a technically valid black file.
  const probe = document.createElement("canvas");
  probe.width = 64;
  probe.height = 36;
  const probeContext = probe.getContext("2d", { willReadFrequently: true });

  const paint = () => {
    const rect = coverRect(canvas.width, canvas.height, width, height);
    context.fillStyle = "#05070a";
    context.fillRect(0, 0, width, height);
    context.drawImage(canvas, rect.x, rect.y, rect.width, rect.height);
    paints += 1;
    // Sample the first frames as well: a software rasteriser may paint only a
    // handful of times during a short recording, and the old every-eighth rule
    // then declared a perfectly valid shader black.
    if (!contentSeen && probeContext && (paints <= 6 || paints % 8 === 0)) {
      probeContext.drawImage(composition, 0, 0, probe.width, probe.height);
      const { data } = probeContext.getImageData(0, 0, probe.width, probe.height);
      let different = 0;
      for (let index = 0; index < data.length; index += 4) {
        if (
          Math.abs((data[index] ?? 0) - 5) > 6 ||
          Math.abs((data[index + 1] ?? 0) - 7) > 6 ||
          Math.abs((data[index + 2] ?? 0) - 10) > 6
        ) {
          different += 1;
        }
      }
      if (different > 20) contentSeen = true;
    }
  };

  // A WebGL stage renders on demand and copies while the buffer is still
  // valid; copying from an independent rAF reads an already cleared buffer.
  const hasRenderer = hasStageRenderer(canvas);
  if (hasRenderer) beginStageRecording(canvas);
  const releaseStage = () => {
    if (hasRenderer) endStageRecording(canvas);
  };
  const loop = () => {
    if (hasRenderer) renderStageFrame(canvas);
    paint();
    if (!stopped) frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);

  const stream = composition.captureStream(fps);
  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: Math.min(12_000_000, Math.round(width * height * 0.16)) });
  } catch {
    stopped = true;
    cancelAnimationFrame(frame);
    releaseStage();
    return null;
  }

  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };

  let timer = 0;
  const finish = () => {
    if (recorder.state !== "inactive") recorder.stop();
  };
  // A continuous recording still has a ceiling; the caller's stop button is the
  // normal path and the cap is the safety net.
  const stopAfter = options.durationMs ?? EXPORT_MAX_CONTINUOUS_MS;
  timer = window.setTimeout(finish, Math.min(stopAfter, EXPORT_MAX_CONTINUOUS_MS));

  const done = new Promise<RecordedStage | null>((resolve) => {
    recorder.onstop = async () => {
      stopped = true;
      cancelAnimationFrame(frame);
      releaseStage();
      window.clearTimeout(timer);
      stream.getTracks().forEach((track) => track.stop());
      if (!contentSeen) {
        resolve(null);
        return;
      }
      const blob = new Blob(chunks, { type: "video/webm" });
      const metadata = await validateWebmBlob(blob);
      resolve(metadata ? { blob, metadata, bytes: blob.size, requestedMs: options.durationMs } : null);
    };
    recorder.onerror = () => {
      stopped = true;
      cancelAnimationFrame(frame);
      releaseStage();
      window.clearTimeout(timer);
      resolve(null);
    };
  });

  // No timeslice: the recorder finalises the file with a Duration element, so
  // the exported WebM can be validated and seeked. Timeslice chunks are stream
  // fragments without a duration.
  recorder.start();
  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      releaseStage();
      finish();
    },
    done,
  };
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 102.4) / 10} kB`;
  return `${Math.round(bytes / 104857.6) / 10} MB`;
}
