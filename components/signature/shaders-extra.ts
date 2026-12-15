/**
 * Two additional original shaders for the Signature Lab.
 *
 * Both reuse the shared noise/precision block from `shaders.ts`; no upstream
 * GLSL is copied. They are deliberately cheaper than the glass orb: one
 * raymarches three metaballs, the other composites a pseudo-volumetric tunnel.
 */

import { COMMON } from "@/components/signature/shaders";

export const FERROFLUID_FRAGMENT = `${COMMON}
uniform float u_tension;
uniform float u_chrome;
uniform float u_ripple;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / max(k, 0.001), 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float map(vec3 p) {
  float t = u_time * 0.6;
  vec3 q = p;
  q.xy = mat2(cos(t * 0.22), -sin(t * 0.22), sin(t * 0.22), cos(t * 0.22)) * q.xy;

  vec3 a = vec3(-0.48 + sin(t * 0.8) * 0.12, 0.02 + cos(t * 0.65) * 0.12, 0.0);
  vec3 b = vec3(0.46 + cos(t * 0.7) * 0.12, -0.1 + sin(t * 0.9) * 0.1, 0.08);
  vec3 c = vec3(0.02 + sin(t * 0.5) * 0.08, 0.5 + cos(t * 0.75) * 0.08, -0.08);

  float d = length(q - a) - 0.5;
  d = smin(d, length(q - b) - 0.4, u_tension);
  d = smin(d, length(q - c) - 0.29, u_tension);

  // Surface tension ripples and a pointer-driven bulge. Both displace the
  // distance field, so lighting follows the new silhouette.
  d += noise3(q * 2.4 + vec3(0.0, t, 0.0)) * 0.06 * u_ripple;
  vec3 pointer = vec3(u_pointer * 0.9, 0.15);
  d -= 0.1 * u_ripple * exp(-dot(q - pointer, q - pointer) * 5.0);
  return d;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0015, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)
  ));
}

vec3 chrome(vec3 r) {
  float y = clamp(r.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 sky = mix(u_colB * 0.5, vec3(0.82, 0.9, 1.0), pow(y, 1.6));
  vec3 ground = mix(u_colA * 0.3, u_colB * 0.06, smoothstep(0.0, 0.42, y));
  vec3 base = mix(ground, sky, smoothstep(0.44, 0.56, y));
  float horizon = exp(-abs(y - 0.5) * 20.0);
  float strip = pow(max(0.0, sin(atan(r.z, r.x) * 3.0 + u_time * 0.45)), 26.0);
  base += u_colA * horizon * 0.9;
  base += u_colB * strip * 0.55;
  return base;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec3 ro = vec3(u_pointer.x * 0.35, u_pointer.y * 0.28, 3.6);
  vec3 rd = normalize(vec3(uv, -1.55));

  float t = 0.0;
  float hit = 0.0;
  for (int i = 0; i < 72; i++) {
    if (float(i) >= u_steps) break;
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < 0.0015) { hit = 1.0; break; }
    t += max(0.012, d * 0.82);
    if (t > 8.0) break;
  }

  vec3 col = mix(u_colB * 0.06, vec3(0.01), smoothstep(0.0, 0.9, length(uv)));
  col += u_colA * 0.035;

  if (hit > 0.5) {
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p);
    vec3 v = -rd;
    vec3 l = normalize(vec3(u_pointer.x * 1.4 + 0.5, 1.1, 0.9));
    vec3 reflected = chrome(reflect(rd, n));
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    float spec = pow(max(dot(reflect(-l, n), v), 0.0), 58.0);

    col = reflected * (0.55 + u_chrome * 0.45);
    col = mix(col, u_colA, fresnel * 0.45);
    col += vec3(1.0) * spec * 0.9;
    col *= 0.8 + 0.35 * max(dot(n, l), 0.0);

    // Contact darkening at the base keeps the metal from floating.
    col *= smoothstep(-0.9, -0.15, p.y);
  } else {
    col += u_colB * 0.06 * exp(-abs(uv.y) * 5.0);
  }

  col = pow(max(col, 0.0), vec3(0.86));
  gl_FragColor = vec4(col, 1.0);
}
`;

export const LIGHT_TUNNEL_FRAGMENT = `${COMMON}
uniform float u_twist;
uniform float u_density;
uniform float u_glow;

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 p = uv;
  float radius = length(p);
  float angle = atan(p.y, p.x);

  // A perspective tunnel: depth grows non-linearly towards the centre, and the
  // twist rotates the rings as they recede.
  float depth = u_density / (radius + 0.16);
  float spin = u_time * 0.6;
  float a = angle + depth * u_twist + spin;
  float rings = sin(depth * 7.2 - u_time * 3.2 + a * 2.0);
  float spokes = sin(a * 9.0 + depth * 1.4);
  float streak = pow(max(0.0, sin(a * 3.0 + depth * 0.5)), 18.0);

  float ringLight = smoothstep(0.55, 1.0, rings) * (0.55 + 0.45 * spokes);
  float core = exp(-radius * 7.5) * (1.0 + 0.35 * sin(u_time * 1.7));

  vec3 col = u_colB * 0.035;
  col += u_colA * ringLight * (0.35 + u_glow);
  col += u_colB * streak * 0.4 * (0.5 + u_glow);
  col += mix(u_colB, vec3(1.0), 0.55) * core * 0.9;

  // Per-channel offsets separate the rings slightly, like a cheap lens.
  float offset = 0.012 + 0.02 * u_glow;
  float rRing = smoothstep(0.6, 1.0, sin((depth + offset) * 7.2 - u_time * 3.2 + a * 2.0));
  float bRing = smoothstep(0.6, 1.0, sin((depth - offset) * 7.2 - u_time * 3.2 + a * 2.0));
  col.r += rRing * u_colA.r * 0.28;
  col.b += bRing * u_colB.b * 0.32;

  float vignette = smoothstep(1.35, 0.25, radius);
  col *= 0.35 + vignette * 0.85;
  col = pow(max(col, 0.0), vec3(0.9));
  gl_FragColor = vec4(col, 1.0);
}
`;
