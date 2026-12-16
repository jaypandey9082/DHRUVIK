/**
 * Target silhouette for the closing particle morph.
 *
 * The real mark (C1 "Circumpolar D": stem + 220deg orbit arc + pole dot) is loaded lazily from
 * pre-sampled point files in /public/3d (`loadLogoPoints`). `sampleLogoPoints` is the synchronous
 * procedural fallback (a bold D + star) used until the file arrives or if the fetch fails.
 * Contract: `positions` (xyz per point, centred on the origin, ~3.2 units tall) and `accent`
 * (1 for points that should glow orange, e.g. the pole dot, else 0).
 */
import { rng } from "./scene/config";

export type LogoSample = {
  /** count * 3 floats, centred on the origin, roughly 3.2 units tall. */
  positions: Float32Array;
  /** count floats: 1 = accent (orange star), 0 = body. */
  accent: Float32Array;
};

const H = 1.3; // half height of the D
const STEM_X = -1.1;
const BOWL_X = -0.15;
const BOWL_RX = 1.3;
const IN_X = -0.5;
const IN_H = 0.72;
const IN_RX = 0.78;
const STAR = { x: 1.42, y: 1.32, r: 0.42 };
const OFFSET_X = -0.15; // visual centring (the star widens the right side)

function insideOuter(x: number, y: number) {
  if (x < STEM_X || Math.abs(y) > H) return false;
  if (x <= BOWL_X) return true;
  const dx = (x - BOWL_X) / BOWL_RX;
  const dy = y / H;
  return dx * dx + dy * dy <= 1;
}

function insideInner(x: number, y: number) {
  if (x < IN_X || Math.abs(y) > IN_H) return false;
  if (x <= BOWL_X) return true;
  const dx = (x - BOWL_X) / IN_RX;
  const dy = y / IN_H;
  return dx * dx + dy * dy <= 1;
}

const insideD = (x: number, y: number) => insideOuter(x, y) && !insideInner(x, y);

/** Four-point star (astroid-like): |x|^p + |y|^p <= r^p with p < 1. */
function insideStar(x: number, y: number) {
  const p = 0.62;
  const dx = Math.abs(x - STAR.x);
  const dy = Math.abs(y - STAR.y);
  return Math.pow(dx, p) + Math.pow(dy, p) <= Math.pow(STAR.r, p);
}

/** Point on the D outline (outer and inner contours) for crisp edges. */
function outlinePoint(r: () => number): [number, number] {
  const u = r();
  const inner = r() < 0.38;
  const h = inner ? IN_H : H;
  const left = inner ? IN_X : STEM_X;
  const rx = inner ? IN_RX : BOWL_RX;
  if (u < 0.2) return [left, (r() * 2 - 1) * h]; // stem edge
  if (u < 0.4) {
    // top/bottom straight edges
    const x = left + r() * (BOWL_X - left);
    return [x, r() < 0.5 ? h : -h];
  }
  const a = (r() - 0.5) * Math.PI; // bowl arc
  return [BOWL_X + Math.cos(a) * rx, Math.sin(a) * h];
}

export function sampleLogoPoints(count: number, seed = 7): LogoSample {
  const r = rng(seed);
  const positions = new Float32Array(count * 3);
  const accent = new Float32Array(count);
  const starCount = Math.round(count * 0.07);
  const outlineCount = Math.round(count * 0.22);

  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    if (i < starCount) {
      do {
        x = STAR.x + (r() * 2 - 1) * STAR.r;
        y = STAR.y + (r() * 2 - 1) * STAR.r;
      } while (!insideStar(x, y));
      accent[i] = 1;
    } else if (i < starCount + outlineCount) {
      [x, y] = outlinePoint(r);
      x += (r() - 0.5) * 0.03;
      y += (r() - 0.5) * 0.03;
    } else {
      do {
        x = STEM_X + r() * (BOWL_X + BOWL_RX - STEM_X);
        y = (r() * 2 - 1) * H;
      } while (!insideD(x, y));
    }
    positions[i * 3] = x + OFFSET_X;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = (r() - 0.5) * (accent[i] ? 0.1 : 0.22);
  }

  // Shuffle so any prefix (setDrawRange on low quality) is still a fair sample of the shape.
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    for (let k = 0; k < 3; k++) {
      const tmp = positions[i * 3 + k];
      positions[i * 3 + k] = positions[j * 3 + k];
      positions[j * 3 + k] = tmp;
    }
    const ta = accent[i];
    accent[i] = accent[j];
    accent[j] = ta;
  }
  return { positions, accent };
}

// ---------------------------------------------------------------- real mark (pre-sampled points)

/** Half height in scene units of the loaded mark (points are normalised to [-1, 1]). */
const MARK_HALF_HEIGHT = 1.6;

export const LOGO_POINTS_URL = { desktop: "/3d/mark-points.json", mobile: "/3d/mark-points-mobile.json" } as const;

type MarkFile = {
  count: number;
  points: number[]; // x, y, x, y ... in [-1, 1], y up
  dotCenter?: [number, number];
  dotRadius?: number;
};

/**
 * Fetches the pre-sampled mark and maps it onto `count` particles (shuffled, so any prefix is a
 * fair sample; reused points get a tiny jitter). Points inside the pole dot become accents.
 * Resolves to null on any failure (keep the procedural fallback).
 */
export async function loadLogoPoints(count: number, url: string, seed = 7): Promise<LogoSample | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as MarkFile;
    const n = Math.floor((data.points?.length ?? 0) / 2);
    if (n < 16) return null;
    const [dcx, dcy] = data.dotCenter ?? [-0.05, 0];
    const dr = data.dotRadius ?? 0.15;

    const r = rng(seed);
    const order = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    const positions = new Float32Array(count * 3);
    const accent = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const k = order[i % n];
      const repeat = i >= n;
      const x = data.points[k * 2] + (repeat ? (r() - 0.5) * 0.02 : 0);
      const y = data.points[k * 2 + 1] + (repeat ? (r() - 0.5) * 0.02 : 0);
      const inDot = (x - dcx) ** 2 + (y - dcy) ** 2 <= dr * dr;
      accent[i] = inDot ? 1 : 0;
      positions[i * 3] = x * MARK_HALF_HEIGHT;
      positions[i * 3 + 1] = y * MARK_HALF_HEIGHT;
      positions[i * 3 + 2] = (r() - 0.5) * (inDot ? 0.08 : 0.18);
    }
    return { positions, accent };
  } catch {
    return null;
  }
}
