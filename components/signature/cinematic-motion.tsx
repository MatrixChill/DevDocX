"use client";

import { useEffect, useRef } from "react";
import type { SignatureValues } from "@/lib/signature-lab";
import { drawCinematicFrame } from "@/lib/cinematic";
import { startCanvasStage } from "@/lib/stage-loop";

export function CinematicMotion({
  values,
  colors,
  playing,
  label,
}: {
  values: SignatureValues;
  colors: [string, string, string];
  playing: boolean;
  label: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const stage = startCanvasStage(canvas, {
      playing,
      maxDpr: 1.6,
      getValues: () => valuesRef.current,
      draw: (context, state, current) => {
        drawCinematicFrame(context, state.width, state.height, state.time * Number(current.speed ?? 1), {
          text: String(current.text ?? "DEVDOCX"),
          subtitle: String(current.subtitle ?? "CREATIVE LIBRARY"),
          duration: Number(current.duration ?? 6),
          intensity: Number(current.intensity ?? 1),
          colors,
        });
      },
    });
    return () => stage.destroy();
  }, [colors, playing]);

  return (
    <>
      <canvas ref={canvasRef} className="signature-canvas" aria-hidden="true" />
      <span className="sr-only">
        {label}: {String(values.text ?? "DEVDOCX")} — {String(values.subtitle ?? "CREATIVE LIBRARY")}
      </span>
    </>
  );
}
