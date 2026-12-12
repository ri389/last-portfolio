import { layerPalette } from "@/design/tokens";

/**
 * Pure maths of the descent, shared by the DOM overlay and the 3D scenes.
 * Scroll progress p ∈ [0, STATIONS-1] maps to a position u ∈ [0, 1] along the camera path.
 * Between two stations the camera holds still near each stop ("dwell") and travels
 * in the middle of the segment, exactly like docs/prototype.
 */

export const STATION_COUNT = 6;

/** Position along the path (0..1) of each station, set by the path geometry (see three/path.ts). */
export type Stops = readonly [number, number, number, number, number, number];

export const smoothstep = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

/** Portion of each segment, on each side, where the camera stays at the station. */
export const DWELL = 0.22;

export interface StationState {
  /** Continuous station index, 0..5. */
  p: number;
  /** Segment start index (0..4) and fraction within the segment. */
  k: number;
  fr: number;
  /** Target position along the path. */
  u: number;
  /** Nearest station, and whether the visitor is stopped there (panel visible). */
  nearest: number;
  dwelling: boolean;
}

export function stationState(progress: number, stops: Stops): StationState {
  const p = clamp(progress, 0, 1) * (STATION_COUNT - 1);
  const k = Math.min(STATION_COUNT - 2, Math.floor(p));
  const fr = p - k;
  const eased = smoothstep((fr - DWELL) / (1 - 2 * DWELL));
  const u = stops[k] + (stops[k + 1] - stops[k]) * eased;
  const nearest = Math.round(p);
  return { p, k, fr, u, nearest, dwelling: Math.abs(p - nearest) < 0.2 };
}

/** Scroll progress (0..1) that stops exactly at station `index`. */
export const progressForStation = (index: number) => clamp(index, 0, STATION_COUNT - 1) / (STATION_COUNT - 1);

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, f: number): RGB => [0, 1, 2].map((i) => Math.round(a[i]! + (b[i]! - a[i]!) * f)) as RGB;

/** Background and accent at position u: cyan near the surface, violet in depth. */
export function colorsAt(u: number, stops: Stops): { bg: RGB; accent: RGB } {
  let k = 0;
  while (k < STATION_COUNT - 2 && u > stops[k + 1]) k++;
  const f = smoothstep((u - stops[k]) / (stops[k + 1] - stops[k]));
  const a = layerPalette[k]!;
  const b = layerPalette[k + 1]!;
  return { bg: mix(hex(a.bg), hex(b.bg), f), accent: mix(hex(a.accent), hex(b.accent), f) };
}

export const rgbString = ([r, g, b]: RGB) => `rgb(${r},${g},${b})`;

/** Deterministic PRNG (mulberry32) so scenes look the same on every visit and in tests. */
export function createRandom(seed = 11) {
  let s = seed | 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, range: (a: number, b: number) => a + next() * (b - a) };
}
