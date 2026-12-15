/**
 * Cinematic motion graphics — one deterministic composition, two consumers.
 *
 * The Signature Lab and the Video Playground both call `drawCinematicFrame`.
 * There is no hidden state and no `Math.random()`: the frame at time t is the
 * same on every machine for the same options, which is what makes it usable as
 * a video frame and as the subject of a Remotion/Motion Canvas prompt.
 */

export type CinematicOptions = {
  text: string;
  subtitle?: string;
  duration: number;
  intensity: number;
  colors: [string, string, string];
};

export const CINEMATIC_SAFE = { x: 0.08, y: 0.12 } as const;

function hash(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function smooth(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

function easeOut(value: number) {
  return 1 - Math.pow(1 - clamp(value), 3);
}

function hexRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((part) => part + part).join("") : clean;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(value)) return [154, 230, 110];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function rgba(hex: string, alpha: number) {
  const [red, green, blue] = hexRgb(hex);
  return `rgba(${red},${green},${blue},${clamp(alpha).toFixed(3)})`;
}

function mix(a: string, b: string, amount: number) {
  const [r1, g1, b1] = hexRgb(a);
  const [r2, g2, b2] = hexRgb(b);
  const t = clamp(amount);
  return `rgb(${Math.round(r1 + (r2 - r1) * t)},${Math.round(g1 + (g2 - g1) * t)},${Math.round(b1 + (b2 - b1) * t)})`;
}

function trackedText(
  context: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  baselineY: number,
  size: number,
  tracking: number,
  color: string,
  style: "normal" | "italic" = "normal",
  weight = 700,
) {
  context.save();
  context.font = `${style === "italic" ? "italic " : ""}${weight} ${size}px ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif`;
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  const characters = Array.from(text);
  const widths = characters.map((character) => context.measureText(character).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + tracking * Math.max(0, characters.length - 1);
  let x = centerX - total / 2;
  context.fillStyle = color;
  characters.forEach((character, index) => {
    context.fillText(character, x, baselineY);
    x += (widths[index] ?? 0) + tracking;
  });
  context.restore();
  return total;
}

function glowLine(
  context: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  alpha: number,
  width: number,
) {
  context.save();
  context.globalCompositeOperation = "lighter";
  context.strokeStyle = rgba(color, alpha * 0.25);
  context.lineWidth = width * 5;
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
  context.strokeStyle = rgba(color, alpha);
  context.lineWidth = width;
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
  context.restore();
}

export function drawCinematicFrame(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  options: CinematicOptions,
) {
  const duration = Math.max(1, options.duration);
  const progress = ((time % duration) + duration) % duration / duration;
  const intensity = clamp(options.intensity, 0.2, 2);
  const [primary, secondary, background] = options.colors;
  const unit = Math.min(width, height);
  const title = (options.text || "DEVDOCX").slice(0, 22).toUpperCase();
  const subtitle = (options.subtitle || "CREATIVE LIBRARY").slice(0, 42).toUpperCase();

  context.save();
  context.globalCompositeOperation = "source-over";
  context.clearRect(0, 0, width, height);

  const backdrop = context.createLinearGradient(0, 0, width * 0.2, height);
  backdrop.addColorStop(0, background);
  backdrop.addColorStop(0.55, mix(background, primary, 0.07));
  backdrop.addColorStop(1, mix(background, secondary, 0.12));
  context.fillStyle = backdrop;
  context.fillRect(0, 0, width, height);

  // Slow aurora bands.
  context.save();
  context.globalCompositeOperation = "lighter";
  for (let i = 0; i < 3; i += 1) {
    const phase = progress * Math.PI * 2 + i * 2.1;
    const cx = width * (0.5 + Math.sin(phase * 0.7) * 0.24);
    const cy = height * (0.42 + Math.cos(phase * 0.5) * 0.18);
    const radius = unit * (0.55 + i * 0.12);
    const glow = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
    glow.addColorStop(0, rgba(i === 0 ? primary : secondary, 0.16 * intensity));
    glow.addColorStop(0.55, rgba(i === 0 ? primary : secondary, 0.04 * intensity));
    glow.addColorStop(1, rgba(background, 0));
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);
  }
  context.restore();

  // Perspective floor grid, kept low so the title stays dominant.
  context.save();
  context.globalCompositeOperation = "lighter";
  context.strokeStyle = rgba(primary, 0.1 * intensity);
  context.lineWidth = 1;
  const horizon = height * 0.66;
  for (let i = 0; i <= 12; i += 1) {
    const x = (i / 12) * width;
    context.beginPath();
    context.moveTo(width * 0.5 + (x - width * 0.5) * 0.25, horizon);
    context.lineTo(width * 0.5 + (x - width * 0.5) * 1.8, height);
    context.stroke();
  }
  for (let i = 1; i <= 5; i += 1) {
    const y = horizon + Math.pow(i / 5, 1.8) * (height - horizon);
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
  context.restore();

  // Deterministic particle field with parallax and a soft core.
  context.save();
  context.globalCompositeOperation = "lighter";
  const particleCount = Math.round(150 + 80 * intensity);
  for (let i = 0; i < particleCount; i += 1) {
    const depth = hash(i * 1.7);
    const drift = progress * (0.25 + depth * 0.8);
    const x = (hash(i * 3.3) + Math.sin(progress * 6.28 + i) * 0.02 + drift * 0.08) % 1;
    const y = (hash(i * 5.9) + progress * (0.03 + depth * 0.08)) % 1;
    const px = x * width;
    const py = y * height;
    const size = 0.6 + depth * 2.2;
    const alpha = (0.16 + depth * 0.4) * intensity;
    context.fillStyle = rgba(i % 4 === 0 ? secondary : "#ffffff", alpha);
    context.beginPath();
    context.arc(px, py, size, 0, Math.PI * 2);
    context.fill();
    if (i % 9 === 0) {
      context.fillStyle = rgba(primary, alpha * 0.18);
      context.beginPath();
      context.arc(px, py, size * 4, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();

  // The object: a floating glass ring, drawn as two offset ellipses so the
  // thickness reads without a 3D engine.
  const ringProgress = easeOut(progress / 0.34);
  const ringX = width * 0.5;
  const ringY = height * 0.44;
  const ringRx = unit * 0.19 * (0.7 + ringProgress * 0.3);
  const ringRy = ringRx * (0.34 + Math.sin(progress * Math.PI * 2) * 0.02);
  const rotation = -0.35 + Math.sin(progress * Math.PI * 2) * 0.06;
  context.save();
  context.globalAlpha = ringProgress;
  context.translate(ringX, ringY);
  context.rotate(rotation);
  context.globalCompositeOperation = "lighter";
  const ringGlow = context.createRadialGradient(0, 0, ringRx * 0.2, 0, 0, ringRx * 1.8);
  ringGlow.addColorStop(0, rgba(primary, 0.12 * intensity));
  ringGlow.addColorStop(1, rgba(primary, 0));
  context.fillStyle = ringGlow;
  context.beginPath();
  context.ellipse(0, 0, ringRx * 1.8, ringRy * 2.4, 0, 0, Math.PI * 2);
  context.fill();
  const ringGradient = context.createLinearGradient(-ringRx, -ringRy, ringRx, ringRy);
  ringGradient.addColorStop(0, rgba(secondary, 0.95));
  ringGradient.addColorStop(0.35, rgba("#ffffff", 0.85));
  ringGradient.addColorStop(0.6, rgba(primary, 0.9));
  ringGradient.addColorStop(1, rgba(secondary, 0.25));
  context.strokeStyle = ringGradient;
  context.lineWidth = unit * 0.012;
  context.beginPath();
  context.ellipse(0, 0, ringRx, ringRy, 0, 0, Math.PI * 2);
  context.stroke();
  context.globalAlpha = ringProgress * 0.55;
  context.lineWidth = unit * 0.004;
  context.beginPath();
  context.ellipse(0, ringRy * 0.28, ringRx * 0.94, ringRy * 0.9, 0, 0.1, Math.PI - 0.1);
  context.stroke();
  context.globalAlpha = 1;
  context.restore();

  // Anamorphic streak crossing the object.
  const streakProgress = smooth((progress - 0.32) / 0.24) * (1 - smooth((progress - 0.78) / 0.2));
  if (streakProgress > 0.01) {
    const y = ringY + ringRy * 0.1;
    const half = width * 0.55 * streakProgress;
    const streak = context.createLinearGradient(ringX - half, y, ringX + half, y);
    streak.addColorStop(0, rgba(primary, 0));
    streak.addColorStop(0.35, rgba(primary, 0.5 * intensity));
    streak.addColorStop(0.5, rgba("#ffffff", 0.9 * intensity));
    streak.addColorStop(0.65, rgba(secondary, 0.5 * intensity));
    streak.addColorStop(1, rgba(secondary, 0));
    context.save();
    context.globalCompositeOperation = "lighter";
    context.fillStyle = streak;
    context.fillRect(ringX - half, y - unit * 0.004, half * 2, unit * 0.008);
    context.globalAlpha = 0.25;
    context.fillRect(ringX - half, y - unit * 0.012, half * 2, unit * 0.024);
    context.restore();
  }

  // Title and subtitle reveal.
  const titleIn = easeOut((progress - 0.1) / 0.28);
  const titleSize = Math.min(unit * 0.13, (width * 0.86) / Math.max(4, title.length * 0.62));
  const titleY = height * 0.55;
  context.save();
  context.globalAlpha = titleIn;
  const tracking = titleSize * (0.06 + titleIn * 0.14);
  trackedText(context, title, width / 2, titleY, titleSize, tracking, "#ffffff");
  // A second pass with the gradient and low alpha adds the chromatic edge.
  context.globalAlpha = titleIn * 0.35;
  context.translate(1.5, 0);
  trackedText(context, title, width / 2, titleY, titleSize, tracking, primary);
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.restore();

  // Re-draw the main title on top so the chromatic pass never softens it.
  context.save();
  context.globalAlpha = titleIn;
  trackedText(context, title, width / 2, titleY, titleSize, tracking, "rgba(255,255,255,0.96)");
  context.restore();

  context.save();
  context.globalAlpha = titleIn * 0.65;
  const subtitleSize = Math.max(8, unit * 0.018);
  trackedText(context, subtitle, width / 2, titleY + titleSize * 0.95, subtitleSize, subtitleSize * 0.38, "rgba(255,255,255,0.78)", "normal", 500);
  context.restore();

  // Hairline rules and frame notation.
  const ruleProgress = easeOut((progress - 0.18) / 0.3);
  if (ruleProgress > 0.01) {
    const ruleY = titleY + titleSize * 1.35;
    const half = width * 0.28 * ruleProgress;
    glowLine(context, width / 2 - half, ruleY, width / 2 + half, ruleY, primary, 0.55, 1);
  }
  context.save();
  context.globalAlpha = 0.5;
  context.fillStyle = "rgba(255,255,255,0.6)";
  context.font = `500 ${Math.max(8, unit * 0.014)}px ui-monospace, monospace`;
  context.fillText("DEV / MOTION 001", width * CINEMATIC_SAFE.x, height * 0.16);
  context.textAlign = "right";
  context.fillText(`${(1 + progress * duration).toFixed(1)}s`, width * (1 - CINEMATIC_SAFE.x), height * 0.16);
  context.restore();

  // Letterbox and grain.
  context.fillStyle = "rgba(0,0,0,0.82)";
  context.fillRect(0, 0, width, height * 0.055);
  context.fillRect(0, height * 0.945, width, height * 0.055);

  context.save();
  context.globalAlpha = 0.12;
  for (let i = 0; i < 240; i += 1) {
    const x = hash(i * 2.1 + progress * 3) * width;
    const y = hash(i * 4.7 + progress * 5) * height;
    context.fillStyle = i % 7 === 0 ? rgba(primary, 0.35) : "rgba(255,255,255,0.35)";
    context.fillRect(x, y, 1, 1);
  }
  context.restore();

  const vignette = context.createRadialGradient(width / 2, height * 0.45, unit * 0.2, width / 2, height * 0.45, Math.max(width, height) * 0.75);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.55)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, width, height);

  context.restore();
}
