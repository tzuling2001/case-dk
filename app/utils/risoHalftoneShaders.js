/** 自 Framer Riso Halftone（risoaudioplayer.framer.media shared-lib）還原的 GLSL */

export const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

export const TONE_FRAG = `
precision highp float;
uniform vec2  uRes;
uniform vec2  uToneRes;
uniform float uTime;
uniform float uScale;
uniform float uDensity;
uniform float uContrast;
uniform float uDrift;
uniform vec2  uDir;
uniform float uMode;
uniform float uFreq;
uniform float uWobble;
uniform vec2  uOrigin;
uniform float uSeed;
uniform float uLayer2;
uniform float uVariation;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g  = step(x0.yzx, x0.xyz);
  vec3 l  = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j  = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x  = x_ * ns.x + ns.yyyy;
  vec4 y  = y_ * ns.x + ns.yyyy;
  vec4 h  = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

float fbm(vec3 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    s += a * snoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return s / 0.875;
}

float field(vec2 px, float z) {
  float unit = max(uRes.x, uRes.y);
  vec2 p = px / unit * uScale;
  p -= uDir * uTime * 0.4 * uDrift;
  float n = fbm(vec3(p + uSeed * 7.31, uTime * 0.6 + z));
  float f = n;
  vec2 q = px / unit;
  float TAU = 6.28318;
  if (uMode > 0.5 && uMode < 1.5) {
    vec2 o = uOrigin * uRes / unit;
    f = 0.55 * sin((length(q - o) + n * uWobble * 0.35 / max(uFreq, 0.001)) * uFreq * TAU - uTime * 3.0);
    f = mix(f, n, uWobble * 0.35);
  } else if (uMode > 1.5 && uMode < 2.5) {
    f = 0.55 * sin((dot(q, uDir) + n * uWobble * 0.35 / max(uFreq, 0.001)) * uFreq * TAU - uTime * 3.0);
    f = mix(f, n, uWobble * 0.35);
  } else if (uMode > 2.5) {
    f = n + 0.3 * sin(uTime * 2.0);
  }
  return (f * 0.5) * uContrast + 0.5 + (uDensity - 0.5) * 1.2;
}

float encode(float t) { return clamp((t + 0.25) / 1.5, 0.0, 1.0); }

void main() {
  vec2 px = gl_FragCoord.xy * (uRes / uToneRes);
  float t1 = field(px, 0.0);
  float t2 = uLayer2 > 0.5 ? field(px, uVariation * 4.0) : 0.0;
  gl_FragColor = vec4(encode(t1), encode(t2), 0.0, 1.0);
}
`

export const PRINT_FRAG = `
precision highp float;
uniform sampler2D uTone;
uniform vec2  uRes;
uniform float uDpr;
uniform vec3  uPaper;
uniform vec3  uInk1;
uniform vec3  uInk2;
uniform float uCell;
uniform float uAngle1;
uniform float uAngle2;
uniform float uShape;
uniform float uDotMax;
uniform float uLayer2;
uniform float uOverprint;
uniform vec2  uOffset2;
uniform float uGrain;
uniform vec2  uMouse;
uniform float uMouseR;
uniform float uMouseS;
uniform float uSwell;
uniform vec4  uRingAge;
uniform vec4  uRingAmp;
uniform vec2  uOrigin;
uniform vec2  uJitter;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float ring(float d, float age, float amp) {
  float R = age * 0.8;
  float w = 0.045 + age * 0.05;
  float x = (d - R) / w;
  return amp * exp(-x * x) * exp(-age * 1.3);
}

float toneAt(vec2 cpx, float layer) {
  vec4 s = texture2D(uTone, cpx / uRes);
  float t = (layer < 0.5 ? s.r : s.g) * 1.5 - 0.25;

  vec2 d = cpx - uMouse;
  float r = uMouseR * uDpr;
  t += uMouseS * exp(-dot(d, d) / max(r * r, 1.0));
  t = clamp(t, 0.0, 1.0);

  float unit = max(uRes.x, uRes.y);
  float dist = length(cpx / unit - uOrigin * uRes / unit);
  float rg = ring(dist, uRingAge.x, uRingAmp.x) + ring(dist, uRingAge.y, uRingAmp.y)
           + ring(dist, uRingAge.z, uRingAmp.z) + ring(dist, uRingAge.w, uRingAmp.w);
  float grow = 1.0 + uSwell + rg;
  t = t * grow * grow + rg * 0.12;
  return clamp(t, 0.0, 1.0);
}

float screen(vec2 px, float ang, float layer) {
  float cell = max(uCell * uDpr, 1.0);
  float c = cos(ang);
  float s = sin(ang);
  vec2 q = vec2(c * px.x + s * px.y, -s * px.x + c * px.y);
  vec2 g = q / cell;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  vec2 cq = (id + 0.5) * cell;
  vec2 cpx = vec2(c * cq.x - s * cq.y, s * cq.x + c * cq.y);

  float v = toneAt(cpx, layer);
  float rad = sqrt(v) * uDotMax;

  float d;
  if (uShape < 0.5)      d = length(f);
  else if (uShape < 1.5) d = (abs(f.x) + abs(f.y)) * 0.7071;
  else if (uShape < 2.5) d = max(abs(f.x), abs(f.y)) * 0.886;
  else {
    d = abs(f.y);
    rad = v * uDotMax * 0.8;
  }

  float aa = 0.8 / cell;
  return 1.0 - smoothstep(rad - aa, rad + aa, d);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float speck = hash(floor(px / max(uDpr, 1.0)));
  float inkLoss = 1.0 - uGrain * 0.35 * step(0.82, speck);

  vec2 j1 = uLayer2 > 0.5 ? vec2(0.0) : uJitter;
  float a1 = screen(px - j1 * uDpr, uAngle1, 0.0) * inkLoss;
  vec3 col = uPaper;

  if (uLayer2 > 0.5) {
    float a2 = screen(px - (uOffset2 + uJitter) * uDpr, uAngle2, 1.0) * inkLoss;
    col = mix(col, uInk2, a2);
    col = mix(col, uInk1, a1);
    col = mix(col, uInk1 * uInk2, a1 * a2 * uOverprint);
  } else {
    col = mix(col, uInk1, a1);
  }

  float g = hash(floor(px / max(uDpr, 1.0)) + 3.17) - 0.5;
  col += g * uGrain * 0.12;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`
