/**
 * Decides whether the 3D journey runs, and at which quality.
 * Pure decision (`decideMode`) + browser probing (`probeEnvironment`), so the policy is unit tested.
 */
export type QualityTier = "high" | "medium" | "low";

export type FallbackReason = "user-choice" | "reduced-motion" | "no-webgl" | "save-data" | "low-end";

export type ModeDecision = { mode: "immersive"; tier: QualityTier } | { mode: "quick"; reason: FallbackReason };

export interface Environment {
  webgl: boolean;
  /** WebGL runs on the CPU (SwiftShader, llvmpipe…): technically there, far too slow for the scenes. */
  softwareGL?: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  /** navigator.deviceMemory in GB (Chromium only). */
  deviceMemory?: number;
  cores?: number;
  /** Small or touch-first screen. */
  mobile: boolean;
  /** Explicit choice remembered from the toggle. */
  preference?: "quick" | "immersive";
}

export function decideMode(env: Environment): ModeDecision {
  if (!env.webgl) return { mode: "quick", reason: "no-webgl" };
  if (env.preference === "quick") return { mode: "quick", reason: "user-choice" };

  const lowEnd =
    Boolean(env.softwareGL) ||
    (env.deviceMemory !== undefined && env.deviceMemory < 2) ||
    (env.cores !== undefined && env.cores < 2);
  // An explicit request for the 3D wins over automatic signals (but not over missing WebGL).
  if (env.preference !== "immersive") {
    if (env.reducedMotion) return { mode: "quick", reason: "reduced-motion" };
    if (env.saveData) return { mode: "quick", reason: "save-data" };
    if (lowEnd) return { mode: "quick", reason: "low-end" };
  }

  const modest =
    env.mobile || (env.deviceMemory !== undefined && env.deviceMemory <= 4) || (env.cores !== undefined && env.cores <= 4);
  const tier: QualityTier = lowEnd ? "low" : modest ? "medium" : "high";
  return { mode: "immersive", tier };
}

export const PREFERENCE_KEY = "journey-mode";

export function readPreference(): Environment["preference"] {
  try {
    const v = window.localStorage.getItem(PREFERENCE_KEY);
    return v === "quick" || v === "immersive" ? v : undefined;
  } catch {
    return undefined;
  }
}

export function writePreference(value: "quick" | "immersive") {
  try {
    window.localStorage.setItem(PREFERENCE_KEY, value);
  } catch {
    /* private mode: the choice simply is not remembered */
  }
}

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render driver/i;

function probeWebGL(): { webgl: boolean; softwareGL: boolean } {
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return { webgl: false, softwareGL: false };
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { webgl: true, softwareGL: SOFTWARE_RENDERER.test(renderer) };
  } catch {
    return { webgl: false, softwareGL: false };
  }
}

export function probeEnvironment(): Environment {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return {
    ...probeWebGL(),
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: Boolean(nav.connection?.saveData),
    deviceMemory: nav.deviceMemory,
    cores: nav.hardwareConcurrency,
    mobile: window.matchMedia("(max-width: 900px), (pointer: coarse)").matches,
    preference: readPreference(),
  };
}

/** Particle counts and renderer settings per tier. */
export const qualitySettings = {
  high: { dpr: [1, 2] as [number, number], antialias: true, dust: 3600, flows: [1300, 900], nodes: 85, pulses: 360, components: 200 },
  medium: { dpr: [1, 1.5] as [number, number], antialias: false, dust: 1800, flows: [600, 400], nodes: 55, pulses: 160, components: 110 },
  low: { dpr: [0.75, 1] as [number, number], antialias: false, dust: 900, flows: [300, 200], nodes: 35, pulses: 80, components: 60 },
} as const;

export type QualitySettings = (typeof qualitySettings)[QualityTier];
