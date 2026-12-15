"use client";

/**
 * Bridges a canvas to the export pipeline without coupling the demos to it.
 *
 * A WebGL stage registers a capture that re-renders at the exact requested
 * size (real pixels, not an upscale). A Canvas 2D stage has no such hook, so the
 * generic fallback copies the current bitmap into a composition of the target
 * size, cropping to cover. CSS-only demos have no canvas and no PNG export;
 * the interface says so instead of screenshotting the DOM with a fake.
 */

export type StageCapture = (width: number, height: number) => Promise<Blob | null>;

const captures = new WeakMap<HTMLCanvasElement, StageCapture>();

/**
 * WebGL clears its drawing buffer after compositing, so a recorder cannot copy
 * the canvas from an independent animation frame: it reads black. A stage can
 * register a synchronous renderer; the recorder drives that renderer and copies
 * the canvas in the same task. While the recorder owns the clock, the normal
 * playback loop stands down instead of racing it.
 */
const frameRenderers = new WeakMap<HTMLCanvasElement, () => boolean>();
const recordingStages = new WeakSet<HTMLCanvasElement>();

/**
 * A stage may start in a poster state (heavy shader deferred, software
 * renderer waiting for consent). Exporting is an explicit request, so the
 * pipeline asks the stage to become ready instead of copying an empty canvas.
 */
const activators = new WeakMap<HTMLCanvasElement, () => Promise<boolean>>();

export function registerStageActivator(canvas: HTMLCanvasElement, activate: () => Promise<boolean>) {
  activators.set(canvas, activate);
}

export function unregisterStageActivator(canvas: HTMLCanvasElement) {
  activators.delete(canvas);
}

export async function prepareStageCanvas(canvas: HTMLCanvasElement): Promise<boolean> {
  const activate = activators.get(canvas);
  if (!activate) return true;
  return activate();
}

export function registerStageRenderer(canvas: HTMLCanvasElement, render: () => boolean) {
  frameRenderers.set(canvas, render);
}

export function unregisterStageRenderer(canvas: HTMLCanvasElement) {
  frameRenderers.delete(canvas);
  recordingStages.delete(canvas);
}

export function hasStageRenderer(canvas: HTMLCanvasElement) {
  return frameRenderers.has(canvas);
}

export function renderStageFrame(canvas: HTMLCanvasElement) {
  return frameRenderers.get(canvas)?.() ?? false;
}

export function beginStageRecording(canvas: HTMLCanvasElement) {
  recordingStages.add(canvas);
}

export function endStageRecording(canvas: HTMLCanvasElement) {
  recordingStages.delete(canvas);
}

export function isStageRecording(canvas: HTMLCanvasElement) {
  return recordingStages.has(canvas);
}

export function registerStageCapture(canvas: HTMLCanvasElement, capture: StageCapture) {
  captures.set(canvas, capture);
}

export function unregisterStageCapture(canvas: HTMLCanvasElement) {
  captures.delete(canvas);
}

export function hasStageCapture(canvas: HTMLCanvasElement) {
  return captures.has(canvas);
}

function copyCanvas(canvas: HTMLCanvasElement, width: number, height: number): Promise<Blob | null> {
  const output = document.createElement("canvas");
  output.width = width;
  output.height = height;
  const context = output.getContext("2d");
  if (!context) return Promise.resolve(null);
  context.fillStyle = "#05070a";
  context.fillRect(0, 0, width, height);
  const sourceWidth = canvas.width;
  const sourceHeight = canvas.height;
  if (sourceWidth > 0 && sourceHeight > 0) {
    const scale = Math.max(width / sourceWidth, height / sourceHeight);
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    context.drawImage(canvas, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
  }
  return new Promise((resolve) => output.toBlob(resolve, "image/png"));
}

/** Exact-size capture when the stage registered one, cover-copy otherwise. */
export function captureStageCanvas(canvas: HTMLCanvasElement, width: number, height: number): Promise<Blob | null> {
  const registered = captures.get(canvas);
  if (registered) return registered(width, height);
  return copyCanvas(canvas, width, height);
}

export function canvasForStage(root: HTMLElement | null): HTMLCanvasElement | null {
  if (!root) return null;
  const canvases = Array.from(root.querySelectorAll<HTMLCanvasElement>("canvas"));
  return canvases.find((canvas) => canvas.offsetWidth > 0 && canvas.offsetHeight > 0) ?? canvases[0] ?? null;
}
