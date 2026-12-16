/**
 * Custom shader materials. Plain three.js (no React) so they can be rendered offline too.
 */
import * as THREE from "three";
import { COLORS, NODES } from "./config";

const N = NODES.length;

// ---------------------------------------------------------------- particles

const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uNet;
uniform float uLogo;
uniform float uDark;
uniform float uSize;
uniform float uPixelRatio;
uniform float uWobble;
uniform vec3 uPointer;
uniform float uPointerStrength;
uniform vec4 uRipple;
uniform float uVis[${N}];
uniform float uHi[${N}];
uniform float uHasSel;

attribute vec3 aNet;
attribute vec3 aLogo;
attribute vec4 aSeed;
attribute vec2 aLink;
attribute float aAccent;

varying float vOrange;
varying float vAlpha;
varying float vMark;
varying float vGlow;

float pick(float idx, bool hi) {
  if (idx < -0.5) return hi ? 0.0 : 1.0;
  int k = int(idx + 0.5);
  float v = 0.0;
  for (int j = 0; j < ${N}; j++) {
    if (j == k) v = hi ? uHi[j] : uVis[j];
  }
  return v;
}

float stagger(float m, float d) {
  float x = clamp((m - d * 0.45) / 0.55, 0.0, 1.0);
  return x * x * (3.0 - 2.0 * x);
}

void main() {
  float d = aSeed.x;
  float m1 = stagger(uNet, d);
  float m2 = stagger(uLogo, fract(d * 7.31));
  float ph = aSeed.w * 6.2831853;

  vec3 drift = vec3(
    sin(uTime * 0.33 + ph),
    cos(uTime * 0.27 + ph * 1.3),
    sin(uTime * 0.21 + ph * 0.7)
  );

  vec3 chaos = position + drift * 0.13;
  vec3 net = aNet + drift * 0.035 * uWobble;
  vec3 logo = aLogo + drift * 0.012;

  vec3 p = mix(chaos, net, m1);
  p = mix(p, logo, m2);

  // organic arc while travelling between layouts
  float travel = m1 * (1.0 - m1) * 4.0 + m2 * (1.0 - m2) * 4.0;
  vec3 dir = normalize(vec3(sin(d * 91.7), cos(d * 47.3), sin(d * 13.1 + 1.0)));
  p += dir * travel * 0.5;

  // pointer repel + glow
  vec2 dp = p.xy - uPointer.xy;
  float infl = exp(-dot(dp, dp) * 1.6) * uPointerStrength;
  p.xy += normalize(dp + 1e-4) * infl * 0.32;
  float glow = infl;

  // tap ripple (expanding ring)
  float age = uRipple.w;
  if (age < 2.5) {
    vec2 rp = p.xy - uRipple.xy;
    float rad = age * 2.4;
    float dd = length(rp);
    float ring = exp(-pow((dd - rad) * 3.2, 2.0)) * exp(-age * 1.7);
    p.xy += normalize(rp + 1e-4) * ring * 0.22;
    glow += ring;
  }

  float inNet = m1 * (1.0 - m2);
  float vis = mix(1.0, pick(aLink.x, false) * pick(aLink.y, false), inNet);
  float hi = max(pick(aLink.x, true), pick(aLink.y, true)) * inNet;
  float dim = mix(1.0, mix(0.28, 1.0, hi), uHasSel * inNet);
  bool dust = aLink.x < -0.5;

  float baseOrange = step(mix(0.968, 0.935, m1), aSeed.z);
  float orange = mix(baseOrange, max(baseOrange, hi), inNet);
  orange = mix(orange, aAccent, m2);
  vOrange = orange;
  vGlow = glow;

  float a = (0.4 + 0.6 * aSeed.y) * vis * dim;
  // on cream: fewer, softer specks (keeps the hero calm); all of them on the stage and in the mark
  a *= mix(mix(smoothstep(0.3, 0.7, aSeed.y), 1.0, max(uDark, m2)), 1.0, aAccent * m2);
  if (dust) a *= mix(1.0, 0.35, inNet);
  a *= mix(1.0, 1.25, m2 * (1.0 - uDark));
  vAlpha = a;
  vMark = m2;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = uSize * (0.55 + aSeed.y * 0.9) * (1.0 + orange * 0.35 + glow * 0.7);
  size *= mix(1.0, 0.85, m2) * (1.0 + aAccent * m2 * 0.5);
  gl_PointSize = size * uPixelRatio / max(0.1, -mv.z);
}
`;

const particleFragment = /* glsl */ `
uniform float uDark;
uniform float uAlpha;
uniform vec3 uGreyLight;
uniform vec3 uGreyDark;
uniform vec3 uOrange;

varying float vOrange;
varying float vAlpha;
varying float vGlow;
varying float vMark;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float soft = smoothstep(0.5, 0.0, r);
  float shape = pow(soft, mix(0.9, 1.6, uDark));
  vec3 grey = mix(uGreyLight, uGreyDark, uDark);
  // the closing mark reads as solid ink on cream (#141414 ~ 0.007 linear)
  grey = mix(grey, vec3(0.007), vMark * (1.0 - uDark));
  vec3 col = mix(grey, uOrange, vOrange);
  col += uOrange * vGlow * 0.5 * uDark;
  float alpha = shape * vAlpha * uAlpha * mix(0.6, 0.95, uDark);
  alpha = min(1.0, alpha * (1.0 + vMark * (1.0 - uDark) * 0.9));
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`;

export type ParticleUniforms = {
  uTime: { value: number };
  uNet: { value: number };
  uLogo: { value: number };
  uDark: { value: number };
  uSize: { value: number };
  uPixelRatio: { value: number };
  uWobble: { value: number };
  uPointer: { value: THREE.Vector3 };
  uPointerStrength: { value: number };
  uRipple: { value: THREE.Vector4 };
  uVis: { value: Float32Array };
  uHi: { value: Float32Array };
  uHasSel: { value: number };
  uAlpha: { value: number };
  uGreyLight: { value: THREE.Color };
  uGreyDark: { value: THREE.Color };
  uOrange: { value: THREE.Color };
};

export function createParticleMaterial(): THREE.ShaderMaterial & { uniforms: ParticleUniforms } {
  const vis = new Float32Array(N);
  NODES.forEach((n, i) => (vis[i] = n.extra ? 0 : 1));
  const uniforms: ParticleUniforms = {
    uTime: { value: 0 },
    uNet: { value: 0 },
    uLogo: { value: 0 },
    uDark: { value: 0 },
    uSize: { value: 26 },
    uPixelRatio: { value: 1 },
    uWobble: { value: 1 },
    uPointer: { value: new THREE.Vector3(99, 99, 0) },
    uPointerStrength: { value: 0 },
    uRipple: { value: new THREE.Vector4(0, 0, 0, 99) },
    uVis: { value: vis },
    uHi: { value: new Float32Array(N) },
    uHasSel: { value: 0 },
    uAlpha: { value: 1 },
    uGreyLight: { value: new THREE.Color(COLORS.greyOnLight) },
    uGreyDark: { value: new THREE.Color(COLORS.greyOnDark) },
    uOrange: { value: new THREE.Color(COLORS.orange) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: particleVertex,
    fragmentShader: particleFragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  return mat as THREE.ShaderMaterial & { uniforms: ParticleUniforms };
}

// ---------------------------------------------------------------- thread (tube)

const threadVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const threadFragment = /* glsl */ `
uniform float uDraw;
uniform float uTime;
uniform float uAlpha;
uniform float uHalo;
uniform vec3 uOrange;
varying vec2 vUv;
void main() {
  float x = vUv.x;
  if (x > uDraw) discard;
  float head = smoothstep(uDraw - 0.05, uDraw, x) * step(0.001, uDraw) * (1.0 - step(0.999, uDraw));
  float pulses = pow(max(0.0, sin((x * 5.0 - uTime * 0.45) * 6.2831853)), 28.0);
  vec3 col = uOrange * (0.85 + head * 0.6 + pulses * 0.7);
  float a = mix(0.7 + head * 0.3 + pulses * 0.3, 0.12 + pulses * 0.16 + head * 0.2, uHalo);
  // soft tail at the very start
  a *= smoothstep(0.0, 0.02, x);
  gl_FragColor = vec4(col, a * uAlpha);
  #include <colorspace_fragment>
}
`;

export function createThreadMaterial(halo: boolean) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDraw: { value: 0 },
      uTime: { value: 0 },
      uAlpha: { value: 0 },
      uHalo: { value: halo ? 1 : 0 },
      uOrange: { value: new THREE.Color(COLORS.orange) },
    },
    vertexShader: threadVertex,
    fragmentShader: threadFragment,
    transparent: true,
    depthWrite: false,
    blending: halo ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

// ---------------------------------------------------------------- halo points (pulses, core glow)

const haloVertex = /* glsl */ `
uniform float uSize;
uniform float uPixelRatio;
attribute float aScale;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * aScale * uPixelRatio / max(0.1, -mv.z);
}
`;

const haloFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uAlpha;
void main() {
  float r = length(gl_PointCoord - 0.5);
  if (r > 0.5) discard;
  float core = smoothstep(0.12, 0.0, r);
  float glow = pow(smoothstep(0.5, 0.0, r), 2.2);
  vec3 col = mix(uColor, vec3(1.0, 0.93, 0.86), core * 0.6);
  gl_FragColor = vec4(col, (glow * 0.6 + core) * uAlpha);
  #include <colorspace_fragment>
}
`;

export function createHaloMaterial(size: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSize: { value: size },
      uPixelRatio: { value: 1 },
      uColor: { value: new THREE.Color(COLORS.orange) },
      uAlpha: { value: 0 },
    },
    vertexShader: haloVertex,
    fragmentShader: haloFragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

// ---------------------------------------------------------------- blob shadow

const shadowVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const shadowFragment = /* glsl */ `
uniform float uAlpha;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float r = length(vUv - 0.5) * 2.0;
  float a = pow(smoothstep(1.0, 0.0, r), 2.4) * uAlpha;
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}
`;

export function createShadowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uAlpha: { value: 0.22 }, uColor: { value: new THREE.Color("#3A352E") } },
    vertexShader: shadowVertex,
    fragmentShader: shadowFragment,
    transparent: true,
    depthWrite: false,
  });
}
