"use client";

import { useState, type CSSProperties } from "react";
import type { ComponentDemo } from "@/lib/components";
import { Demo } from "@/components/design/component-demo";
import { useI18n } from "@/lib/i18n";
import { CopyButton } from "@/components/copy-button";
import {
  DEFAULT_PARAMS,
  GLOW_RANGE,
  SPEED_RANGE,
  clampParams,
  demoParams,
  paramCss,
  paramSummary,
  type DemoParamValues,
} from "@/lib/demo-params";

/**
 * A demonstration plus the variables it actually reads. The sliders write CSS
 * custom properties on the stage; nothing is simulated or re-rendered per
 * frame. `prefers-reduced-motion` still wins: the stylesheet stops the
 * animations regardless of the values here.
 */
const STAGE_COPY = {
  pt: { speed: "Velocidade", glow: "Intensidade", note: "Aplica as variáveis no próprio palco.", copy: "Copiar CSS" },
  en: { speed: "Speed", glow: "Intensity", note: "Applies the variables on the stage itself.", copy: "Copy CSS" },
} as const;

export function DemoStage({ kind, name }: { kind: ComponentDemo; name: string }) {
  const { locale } = useI18n();
  const copy = STAGE_COPY[locale];
  const enabled = demoParams(kind);
  const [values, setValues] = useState<DemoParamValues>(DEFAULT_PARAMS);
  const css = paramCss(kind, values);
  const summary = paramSummary(kind, values);

  const update = (patch: Partial<DemoParamValues>) =>
    setValues((current) => clampParams(kind, { ...current, ...patch }));

  return (
    <div
      className="ddx-stage"
      style={{ "--ddx-speed": values.speed, "--ddx-glow": values.glow } as CSSProperties}
    >
      <div className="ddx-stage__preview">
        <Demo kind={kind} />
      </div>

      {(enabled.speed || enabled.glow) && (
        <div className="ddx-stage__controls">
          {enabled.speed && (
            <label className="ddx-stage__row">
              <span>{copy.speed}</span>
              <input
                type="range"
                min={SPEED_RANGE.min}
                max={SPEED_RANGE.max}
                step={SPEED_RANGE.step}
                value={values.speed}
                onChange={(event) => update({ speed: Number(event.target.value) })}
              />
              <output>{values.speed}×</output>
            </label>
          )}
          {enabled.glow && (
            <label className="ddx-stage__row">
              <span>{copy.glow}</span>
              <input
                type="range"
                min={GLOW_RANGE.min}
                max={GLOW_RANGE.max}
                step={GLOW_RANGE.step}
                value={values.glow}
                onChange={(event) => update({ glow: Number(event.target.value) })}
              />
              <output>{Math.round(values.glow * 100)}%</output>
            </label>
          )}
          <div className="ddx-stage__footer">
            <span className="ddx-stage__note">{copy.note}</span>
            <CopyButton value={css} label={copy.copy} />
          </div>
          <p className="sr-only" aria-live="polite">
            {name}: {summary}
          </p>
        </div>
      )}
    </div>
  );
}
