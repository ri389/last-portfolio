"use client";

import { useSyncExternalStore } from "react";
import type { FallbackReason, QualityTier } from "./capabilities";

/**
 * Tiny store shared by the HTML overlay and the 3D canvas.
 * `progress` changes every scroll frame and is read imperatively (no React render);
 * the other fields change rarely and drive the overlay.
 */
export interface JourneyState {
  mode: "checking" | "quick" | "immersive";
  tier: QualityTier;
  reason?: FallbackReason;
  /** Station the camera is at or heading to, and whether it is stopped there. */
  station: number;
  dwelling: boolean;
  /** Segment being travelled (station k → k+1). */
  segment: number;
  /** 0..1 loading progress of the 3D, 1 = first frame rendered. */
  loading: number;
}

let state: JourneyState = { mode: "checking", tier: "high", station: 0, dwelling: true, segment: 0, loading: 0 };
const listeners = new Set<() => void>();

/** Scroll progress 0..1, written by the scroll driver, read every frame by the camera. */
export const scroll = { progress: 0 };

export const journey = {
  get: () => state,
  set(patch: Partial<JourneyState>) {
    const next = { ...state, ...patch };
    const changed = (Object.keys(patch) as (keyof JourneyState)[]).some((k) => next[k] !== state[k]);
    if (!changed) return;
    state = next;
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

const serverState = state;

export function useJourney<T>(selector: (s: JourneyState) => T): T {
  return useSyncExternalStore(
    journey.subscribe,
    () => selector(journey.get()),
    () => selector(serverState),
  );
}
