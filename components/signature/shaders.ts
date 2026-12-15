/**
 * Fragment shaders for the Signature Lab.
 *
 * Original GLSL written for DevDocX. They implement the *technique* named in
 * the lab data — SDF raymarching, two-interface refraction, thin-film
 * interference, procedural geometry — and share a small noise/utility block.
 * No upstream shader source is copied.
 */

export const COMMON = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform vec3 u_colA;
uniform vec3 u_colB;
// Set by the stage from the render profile; bounds the raymarch loop below.
uniform float u_steps;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash13(i + vec3(0.0, 1.0, 0.0)), hash13(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0.0, 0.0, 1.0)), hash13(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash13(i + vec3(0.0, 1.0, 1.0)), hash13(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z);
}

float fbm3(vec3 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise3(p);
    p *= 2.03;
    amplitude *= 0.5;
  }
  return value;
}

vec3 rotateY(vec3 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

vec3 rotateX(vec3 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
}

vec3 background(vec2 uv, vec3 a, vec3 b) {
  float glow = exp(-length(uv * vec2(1.0, 1.35) - u_pointer * 0.18) * 1.7);
  vec3 col = mix(b * 0.55, a * 0.12, smoothstep(-0.8, 0.9, uv.y));
  col += a * glow * 0.09;
  col += b * 0.35 * smoothstep(0.9, -0.9, uv.y);
  return col;
}

vec3 finish(vec3 col, vec2 uv) {
  // Keep coloured highlights from clipping to white on a wide-gamut stage.
  col = 1.0 - exp(-max(col, 0.0) * 1.08);
  float vignette = smoothstep(1.45, 0.35, length(uv));
  col *= 0.74 + 0.34 * vignette;
  float grain = hash13(vec3(gl_FragCoord.xy, u_time * 0.7));
  col += (grain - 0.5) * 0.018;
  return col;
}
`;

export const FLUID_ORB_FRAGMENT = `${COMMON}
uniform float u_deform;
uniform float u_intensity;
uniform float u_sensitivity;

float map(vec3 p) {
  float t = u_time * 0.42;
  float n = fbm3(p * 1.65 + vec3(0.0, t, t * 0.4));
  float n2 = fbm3(p * 3.1 - vec3(t * 0.6, 0.0, t * 0.25));
  float radius = 1.0 + u_deform * (n - 0.5) * 1.05 + u_deform * 0.22 * (n2 - 0.5);
  return length(p) - radius;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0018, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}

float trace(vec3 ro, vec3 rd) {
  float t = 1.0;
  for (int i = 0; i < 84; i++) {
    if (float(i) >= u_steps) break;
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < 0.0015) return t;
    t += d * 0.82;
    if (t > 6.0) break;
  }
  return -1.0;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 pointer = u_pointer;
  vec3 ro = vec3(pointer.x * 0.62 * u_sensitivity, pointer.y * 0.5 * u_sensitivity, 4.9);
  vec3 target = vec3(pointer.x * 0.2, pointer.y * 0.14, 0.0);
  vec3 forward = normalize(target - ro);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
  vec3 up = cross(forward, right);
  vec3 rd = normalize(uv.x * right + uv.y * up + 1.15 * forward);

  vec3 col = background(uv, u_colA, u_colB);
  float halo = exp(-length(uv - pointer * 0.08) * 2.4);
  col += u_colA * halo * 0.06;

  float t = trace(ro, rd);
  if (t > 0.0) {
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p);
    vec3 view = -rd;
    vec3 light = normalize(vec3(pointer.x * 1.35, pointer.y * 1.1 + 0.95, 1.25));
    vec3 halfDir = normalize(light + view);
    float diffuse = max(dot(n, light), 0.0);
    float specular = pow(max(dot(n, halfDir), 0.0), 58.0);
    float fresnel = pow(1.0 - max(dot(n, view), 0.0), 2.4);
    float band = fbm3(p * 2.3 + vec3(0.0, u_time * 0.18, 0.0));
    vec3 base = mix(u_colA, u_colB, smoothstep(0.08, 0.92, band + fresnel * 0.3));
    col = base * (0.2 + diffuse * 0.95);
    col += u_colA * fresnel * 0.85 * u_intensity;
    col += vec3(specular * 1.45) * u_intensity;
    col += u_colB * pow(max(dot(n, -light), 0.0), 3.0) * 0.16;
    col += vec3(0.72, 0.86, 1.0) * pow(fresnel, 5.0) * 0.32;
  }

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

export const GLASS_ORB_FRAGMENT = `${COMMON}
uniform float u_dispersion;
uniform float u_roughness;
uniform float u_light;
uniform float u_environment;

vec3 environment(vec3 d) {
  float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = mix(u_colB * 0.35, u_colA * 0.42, pow(h, 1.4));
  col += u_colB * 0.1 * smoothstep(0.5, -0.4, d.y);

  if (u_environment < 0.5) {
    vec3 keyDir = normalize(vec3(0.45, 0.85, 0.35));
    float key = pow(max(dot(d, keyDir), 0.0), 28.0);
    col += vec3(1.0, 0.98, 0.94) * key * 1.7;
    float box = smoothstep(0.16, 0.0, abs(d.x + 0.25)) * smoothstep(0.5, 0.1, abs(d.y - 0.35));
    col += vec3(0.9) * box * 0.16;
    float floorLine = smoothstep(0.02, 0.0, abs(d.y + 0.35)) * 0.2;
    col += u_colA * floorLine;
  } else if (u_environment < 1.5) {
    float barA = smoothstep(0.18, 0.0, abs(d.x - 0.42)) * smoothstep(0.6, 0.0, abs(d.y - 0.15));
    float barB = smoothstep(0.12, 0.0, abs(d.z + 0.35)) * smoothstep(0.7, 0.0, abs(d.y + 0.2));
    col += u_colA * barA * 1.35;
    col += u_colB * barB * 1.7;
    col += vec3(0.65, 0.25, 1.0) * pow(max(dot(d, normalize(vec3(-0.5, 0.2, 0.8))), 0.0), 12.0) * 0.5;
  } else if (u_environment < 2.5) {
    vec3 sun = normalize(vec3(-0.45, 0.12, -0.85));
    float disc = smoothstep(0.996, 0.999, dot(d, sun));
    col = mix(vec3(0.18, 0.05, 0.09), u_colA * 0.75, pow(h, 2.2));
    col += u_colB * smoothstep(0.45, 0.0, abs(d.y)) * 0.35;
    col += vec3(1.0, 0.86, 0.62) * disc * 2.4;
    col += vec3(1.0, 0.55, 0.3) * pow(max(dot(d, sun), 0.0), 8.0) * 0.35;
  } else {
    float stripes = smoothstep(0.72, 0.95, sin(d.x * 7.0 + d.y * 2.0) * 0.5 + 0.5);
    col = mix(vec3(0.06, 0.12, 0.2), u_colA * 0.55, h);
    col += u_colB * pow(h, 3.0) * 0.45;
    col += u_colB * stripes * 0.06;
    col += vec3(1.0) * pow(max(dot(d, normalize(vec3(0.2, 0.9, 0.4))), 0.0), 36.0) * 0.7;
  }
  return col * u_light;
}

vec3 refractedSample(vec3 p, vec3 n, vec3 rd, float ior) {
  vec3 inside = refract(rd, n, 1.0 / ior);
  if (length(inside) < 0.001) return environment(reflect(rd, n));

  float b = dot(p, inside);
  float c = dot(p, p) - 1.0;
  float disc = b * b - c;
  if (disc < 0.0) return environment(reflect(rd, n));
  float distance = -b + sqrt(disc);
  vec3 exitPoint = p + inside * max(distance, 0.0);
  vec3 exitNormal = -normalize(exitPoint);
  vec3 outside = refract(inside, exitNormal, ior);
  if (length(outside) < 0.001) outside = reflect(inside, exitNormal);
  return environment(outside);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 pointer = u_pointer;
  vec3 ro = vec3(pointer.x * 0.35, pointer.y * 0.25, 4.9);
  vec3 forward = normalize(vec3(0.0) - ro);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
  vec3 up = cross(forward, right);
  vec3 rd = normalize(uv.x * right + uv.y * up + 1.1 * forward);

  vec3 col = environment(rd) * 0.42;
  col += u_colA * 0.035;
  col *= 1.0 - 0.42 * exp(-pow((uv.y + 0.62) * 3.2, 2.0)) * exp(-pow(uv.x * 1.35, 2.0));

  float b = dot(ro, rd);
  float c = dot(ro, ro) - 1.0;
  float disc = b * b - c;
  if (disc > 0.0) {
    float t = -b - sqrt(disc);
    if (t > 0.0) {
      vec3 p = ro + rd * t;
      vec3 n = normalize(p);
      if (u_roughness > 0.001) {
        float jitter = fbm3(p * 9.0 + u_time * 0.12);
        n = normalize(n + (jitter - 0.5) * u_roughness * 0.65);
      }
      vec3 view = -rd;
      float fresnel = 0.045 + 0.955 * pow(1.0 - max(dot(n, view), 0.0), 5.0);
      vec3 reflection = environment(reflect(rd, n));
      float iorR = 1.5 * (1.0 - u_dispersion);
      float iorG = 1.5;
      float iorB = 1.5 * (1.0 + u_dispersion);
      float red = refractedSample(p, n, rd, iorR).r;
      float green = refractedSample(p, n, rd, iorG).g;
      float blue = refractedSample(p, n, rd, iorB).b;
      vec3 transmission = vec3(red, green, blue);
      vec3 lightDir = normalize(vec3(pointer.x * 1.2, 1.1, 1.1));
      float specular = pow(max(dot(n, normalize(lightDir + view)), 0.0), 260.0);
      col = mix(transmission * u_colA, reflection, clamp(fresnel, 0.0, 0.9));
      col += vec3(1.0) * specular * 1.4 * u_light;
      col += u_colB * pow(max(dot(n, -lightDir), 0.0), 2.0) * 0.22;
    } else {
      col += u_colB * 0.02;
    }
  }

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

export const HOLO_FRAGMENT = `${COMMON}
uniform float u_iridescence;
uniform float u_light;
uniform float u_tilt;
uniform float u_material;

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float map(vec3 p) {
  vec3 q = rotateY(p, u_pointer.x * 0.55 * u_tilt + sin(u_time * 0.25) * 0.12);
  q = rotateX(q, -u_pointer.y * 0.42 * u_tilt + cos(u_time * 0.2) * 0.06);
  q.z += sin(q.x * 2.4 + u_time * 0.6) * 0.035 + cos(q.y * 3.1 - u_time * 0.4) * 0.03;
  return sdRoundBox(q, vec3(1.08, 0.64, 0.12), 0.09);
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0022, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}

float trace(vec3 ro, vec3 rd) {
  float t = 1.2;
  for (int i = 0; i < 76; i++) {
    if (float(i) >= u_steps) break;
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < 0.0018) return t;
    t += d * 0.9;
    if (t > 5.4) break;
  }
  return -1.0;
}

vec3 filmColor(float cosTheta, float thickness, vec3 tint) {
  vec3 phase = vec3(0.0, 0.33, 0.67) + thickness * vec3(1.0, 1.18, 1.36) + cosTheta * 2.2;
  return 0.5 + 0.5 * cos(6.28318 * phase) * tint;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec3 ro = vec3(0.0, 0.0, 4.9);
  vec3 forward = normalize(-ro);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
  vec3 up = cross(forward, right);
  vec3 rd = normalize(uv.x * right + uv.y * up + 1.15 * forward);

  vec3 col = background(uv, u_colA, u_colB);
  col += u_colA * exp(-pow(length(uv - vec2(-0.55, 0.45)), 2.0) * 6.0) * 0.09;
  col += u_colB * exp(-pow(length(uv - vec2(0.65, -0.4)), 2.0) * 5.0) * 0.12;

  float t = trace(ro, rd);
  if (t > 0.0) {
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p);
    vec3 view = -rd;
    vec3 lightDir = normalize(vec3(u_pointer.x * 1.4, u_pointer.y * 1.1 + 1.0, 1.3));
    vec3 halfDir = normalize(lightDir + view);
    float diffuse = max(dot(n, lightDir), 0.0);
    float fresnel = pow(1.0 - max(dot(n, view), 0.0), 3.0);
    float specular = pow(max(dot(n, halfDir), 0.0), 90.0);
    float cosTheta = max(dot(n, view), 0.0);

    float thickness = 0.34 + fbm3(p * 2.6 + u_time * 0.15) * 0.5;
    vec3 film = filmColor(cosTheta, thickness, vec3(1.0));
    vec3 base = mix(u_colA, u_colB, 0.5 + 0.5 * n.y);

    if (u_material < 0.5) {
      col = base * (0.16 + diffuse * 0.6);
      col += film * u_iridescence * (0.34 + specular * 8.0);
      col += film * fresnel * 0.7;
      float streaks = pow(max(0.0, sin((p.x * 7.0 + p.y * 4.0) * 3.1415 + u_time * 0.5)), 10.0);
      col += u_colA * streaks * 0.16;
    } else if (u_material < 1.5) {
      vec3 pearl = mix(vec3(0.92, 0.94, 0.97), film, 0.35);
      col = pearl * (0.32 + diffuse * 0.7);
      col += film * u_iridescence * 0.28;
      col += vec3(specular * 0.7);
      col += vec3(0.8, 0.9, 1.0) * fresnel * 0.5;
    } else {
      float horizon = smoothstep(0.9, -0.2, n.y);
      vec3 chrome = mix(vec3(0.05, 0.07, 0.1), vec3(0.95, 0.98, 1.0), horizon);
      chrome += u_colA * pow(max(0.0, n.y), 3.0) * 0.4;
      col = chrome * (0.35 + diffuse * 0.9);
      col += vec3(specular * 1.8);
      col += film * u_iridescence * 0.18 * fresnel;
    }
    col *= u_light;
    col += vec3(0.75, 0.88, 1.0) * fresnel * 0.28;
  }

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

export const PROCEDURAL_FRAGMENT = `${COMMON}
uniform float u_form;
uniform float u_material;
uniform float u_complexity;
uniform float u_light;

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdGyroid(vec3 p) {
  vec3 q = p * u_complexity;
  float g = dot(sin(q), cos(q.zxy));
  return (abs(g) - 0.32) / u_complexity;
}

float sdSupershape(vec3 p) {
  float theta = atan(p.z, p.x);
  float phi = atan(p.y, length(p.xz));
  float radius = 0.86
    + 0.15 * cos(3.0 * theta) * cos(2.0 * phi)
    + 0.09 * sin(5.0 * phi + u_time * 0.2);
  return length(p) - radius;
}

float map(vec3 p) {
  vec3 q = rotateY(p, u_time * 0.35);
  q = rotateX(q, 0.32 + u_pointer.y * 0.3);
  if (u_form < 0.5) return max(sdGyroid(q), length(q) - 1.15);
  if (u_form < 1.5) return sdTorus(rotateX(q, 0.45), vec2(0.82, 0.3));
  return sdSupershape(q);
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0018, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}

float trace(vec3 ro, vec3 rd) {
  float t = 1.4;
  for (int i = 0; i < 92; i++) {
    if (float(i) >= u_steps) break;
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < 0.0016) return t;
    t += d * 0.88;
    if (t > 6.0) break;
  }
  return -1.0;
}

vec3 shade(vec3 p, vec3 n, vec3 view, vec3 lightDir) {
  vec3 halfDir = normalize(lightDir + view);
  float diffuse = max(dot(n, lightDir), 0.0);
  float specular = pow(max(dot(n, halfDir), 0.0), 72.0);
  float fresnel = pow(1.0 - max(dot(n, view), 0.0), 2.6);
  float rim = pow(1.0 - max(dot(n, view), 0.0), 4.0);
  vec3 base = mix(u_colA, u_colB, 0.5 + 0.5 * n.y);
  vec3 col;

  if (u_material < 0.5) {
    col = mix(vec3(0.86, 0.9, 0.96), base, 0.35) * (0.28 + diffuse * 0.9);
    col += base * fresnel * 0.55;
    col += vec3(specular * 0.9);
  } else if (u_material < 1.5) {
    col = mix(u_colB * 0.3, u_colA, 0.5 + 0.5 * n.y) * (0.12 + diffuse * 0.55);
    col += u_colA * pow(max(0.0, sin(p.x * 6.0 + p.y * 4.0)), 8.0) * 0.16;
    col += vec3(specular * 1.6);
    col += base * fresnel * 0.32;
  } else if (u_material < 2.5) {
    col = mix(u_colB * 0.55, u_colA, diffuse) * (0.3 + diffuse * 1.1);
    col += u_colA * rim * 0.7;
    col += vec3(1.0, 0.55, 0.28) * specular * 1.1;
  } else {
    vec3 grid = abs(fract(p * 7.0) - 0.5);
    float line = smoothstep(0.44, 0.49, max(grid.x, max(grid.y, grid.z)));
    col = (0.05 + line * 0.9) * base * (0.4 + diffuse * 1.2);
    col += u_colA * rim * 0.8;
    col += vec3(specular * 0.8);
  }
  return col * u_light;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec3 ro = vec3(u_pointer.x * 0.45, u_pointer.y * 0.35, 4.9);
  vec3 forward = normalize(vec3(0.0) - ro);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
  vec3 up = cross(forward, right);
  vec3 rd = normalize(uv.x * right + uv.y * up + 1.15 * forward);

  vec3 col = background(uv, u_colA, u_colB);
  col += u_colA * 0.03;
  float t = trace(ro, rd);
  if (t > 0.0) {
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p);
    vec3 view = -rd;
    vec3 lightDir = normalize(vec3(u_pointer.x * 1.1 + 0.6, 1.0, 1.2));
    col = shade(p, n, view, lightDir);
    col += vec3(0.55, 0.75, 1.0) * pow(1.0 - max(dot(n, view), 0.0), 5.0) * 0.35;
  }

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;
