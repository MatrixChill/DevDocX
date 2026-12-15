"use client";

import type { CSSProperties } from "react";
import clsx from "clsx";
import { ArrowRight, Circle, Sparkles, Square } from "lucide-react";
import {
  BACKGROUND_LABELS,
  SCENARIO_LABELS,
  mixerTokens,
  type MixerRecipe,
} from "@/lib/mixer";

/**
 * The composition itself. Everything here is driven by the recipe's tokens, so
 * moving a control moves the picture. The stage draws with CSS only: no WebGL,
 * no canvas and no library, because the point is to show the material and the
 * type, not to cost a frame budget on a page that also scrolls.
 */

/** Deterministic dot field: the same recipe always gives the same picture. */
function dots(density: number) {
  const count = Math.max(0, Math.min(56, Math.round(density * 0.56)));
  return Array.from({ length: count }, (_, index) => {
    const x = ((index * 37) % 97) + 1.5;
    const y = ((index * 61) % 93) + 2;
    const size = 1 + ((index * 7) % 3);
    const delay = ((index * 13) % 40) / 10;
    return { x, y, size, delay, key: index };
  });
}

export function MixerStage({ recipe, locale }: { recipe: MixerRecipe; locale: "pt" | "en" }) {
  const en = locale === "en";
  const tokens = mixerTokens(recipe);
  const style = tokens as CSSProperties;
  const moving = recipe.motion === "full";

  return (
    <div
      className="mx-stage"
      style={style}
      data-bg={recipe.background}
      data-motion={recipe.motion}
      data-scenario={recipe.scenario}
      data-orb={recipe.orb.on ? "on" : "off"}
      data-kinetic={recipe.kinetic}
      aria-label={`${en ? "Preview" : "Pré-visualização"}: ${SCENARIO_LABELS[recipe.scenario][locale]} · ${BACKGROUND_LABELS[recipe.background][locale]}`}
      role="img"
    >
      <div className="mx-stage__bg" aria-hidden="true" />
      <div className="mx-stage__mesh" aria-hidden="true" />
      {recipe.aura.on && <div className="mx-stage__aura" aria-hidden="true" />}
      {recipe.orb.on && (
        <div className="mx-stage__orb" aria-hidden="true" data-tone={recipe.orb.tone}>
          <span className="mx-stage__orb-core" />
          <span className="mx-stage__orb-ring" />
          <span className="mx-stage__orb-ring mx-stage__orb-ring--late" />
        </div>
      )}
      {recipe.particles.on && (
        <div className="mx-stage__particles" aria-hidden="true">
          {dots(recipe.particles.density).map((dot) => (
            <span
              key={dot.key}
              style={{
                left: `${dot.x}%`,
                top: `${dot.y}%`,
                width: dot.size,
                height: dot.size,
                animationDelay: moving ? `${dot.delay}s` : undefined,
              }}
            />
          ))}
        </div>
      )}

      <div className="mx-stage__content">
        {recipe.scenario === "landing" && <Landing recipe={recipe} en={en} />}
        {recipe.scenario === "portfolio" && <Portfolio recipe={recipe} en={en} />}
        {recipe.scenario === "dashboard" && <Dashboard recipe={recipe} en={en} />}
        {recipe.scenario === "ai" && <AiInterface recipe={recipe} en={en} />}
      </div>

      <div className="mx-stage__texture" data-texture={recipe.texture.type} aria-hidden="true" />

      <span className="mx-stage__stamp">
        {SCENARIO_LABELS[recipe.scenario][locale]} · {recipe.palette}
      </span>
    </div>
  );
}

function Landing({ recipe, en }: { recipe: MixerRecipe; en: boolean }) {
  return (
    <div className="mx-landing">
      <div className="mx-landing__copy">
        <p className="mx-kicker">
          <Sparkles size={11} /> {en ? "New release" : "Novo lançamento"}
        </p>
        <h3 className="mx-title">{recipe.headline}</h3>
        <p className="mx-sub">{recipe.sub}</p>
        <div className="mx-actions">
          <span className="mx-button">
            {en ? "Start free" : "Começar grátis"} <ArrowRight size={12} />
          </span>
          <span className="mx-button mx-button--ghost">{en ? "See the demo" : "Ver a demo"}</span>
        </div>
        <p className="mx-proof">
          <span className="mx-avatars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {en ? "Used by 1 240 teams this week" : "Usado por 1 240 equipas esta semana"}
        </p>
      </div>
      <div className="mx-glass">
        <div className="mx-glass__row">
          <span>{en ? "Latency" : "Latência"}</span>
          <strong>42 ms</strong>
        </div>
        <div className="mx-glass__spark" aria-hidden="true">
          {[28, 44, 36, 58, 50, 72, 64, 88].map((height, index) => (
            <i key={index} style={{ height: `${height}%` }} />
          ))}
        </div>
        <div className="mx-glass__row mx-glass__row--muted">
          <span>{en ? "Uptime" : "Disponibilidade"}</span>
          <strong>99.98%</strong>
        </div>
      </div>
    </div>
  );
}

function Portfolio({ recipe, en }: { recipe: MixerRecipe; en: boolean }) {
  return (
    <div className="mx-portfolio">
      <header>
        <p className="mx-kicker">Studio · 2026</p>
        <h3 className="mx-title">{recipe.headline}</h3>
        <p className="mx-sub">{recipe.sub}</p>
      </header>
      <div className="mx-works">
        {[
          { name: en ? "Identity" : "Identidade", tag: "Brand" },
          { name: en ? "Editorial" : "Editorial", tag: "Web" },
          { name: en ? "Motion" : "Movimento", tag: "3D" },
        ].map((work) => (
          <article key={work.name} className="mx-work">
            <div className="mx-work__frame" aria-hidden="true" />
            <p>{work.name}</p>
            <span>{work.tag}</span>
          </article>
        ))}
      </div>
    </div>
  );
}

function Dashboard({ recipe, en }: { recipe: MixerRecipe; en: boolean }) {
  return (
    <div className="mx-dash">
      <header className="mx-dash__head">
        <h3>{recipe.headline}</h3>
        <p>{recipe.sub}</p>
      </header>
      <div className="mx-metrics">
        {[
          { label: en ? "Revenue" : "Receita", value: "€128k", delta: "+12%" },
          { label: en ? "Latency" : "Latência", value: "38 ms", delta: "−8%" },
          { label: en ? "Margin" : "Margem", value: "61%", delta: "+3%" },
        ].map((metric) => (
          <div key={metric.label} className="mx-metric">
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
            <em>{metric.delta}</em>
          </div>
        ))}
      </div>
      <div className="mx-dash__body">
        <div className="mx-chart" aria-hidden="true">
          {[40, 62, 48, 75, 58, 88, 70, 96].map((height, index) => (
            <i key={index} style={{ height: `${height}%` }} />
          ))}
        </div>
        <ul className="mx-events">
          {(en
            ? ["Deploy finished in 42 s", "Cache hit ratio 94%", "New key created"]
            : ["Deploy terminou em 42 s", "Cache acertou 94%", "Nova chave criada"]
          ).map((event) => (
            <li key={event}>
              <Circle size={7} /> {event}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AiInterface({ recipe, en }: { recipe: MixerRecipe; en: boolean }) {
  return (
    <div className="mx-ai">
      <header className="mx-ai__head">
        <span className="mx-ai__state" aria-hidden="true" />
        {en ? "Agent online" : "Agente online"}
      </header>
      <div className="mx-ai__thread">
        <p className="mx-bubble mx-bubble--user">{en ? "Build a landing for my studio" : "Constrói uma landing para o meu estúdio"}</p>
        <p className="mx-bubble">
          {recipe.headline} {recipe.sub}
        </p>
      </div>
      <div className="mx-composer">
        <Square size={11} />
        <span>{en ? "Ask or drop a file…" : "Pergunta ou larga um ficheiro…"}</span>
        <ArrowRight size={12} />
      </div>
    </div>
  );
}
