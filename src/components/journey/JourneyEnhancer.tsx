"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { decideMode, probeEnvironment, writePreference } from "./capabilities";
import { JourneyOverlay } from "./JourneyOverlay";
import type { ScrollDriver } from "./scroll-driver";
import { journey, useJourney } from "./store";

/** The 3D bundle (three, R3F, drei) is never part of the first load. */
const Experience = dynamic(() => import("@/components/three/Experience"), { ssr: false });

/** In-page anchors handled by moving the camera instead of jumping. */
const ANCHOR_STATIONS: Record<string, number> = { contenu: 0, projets: 1, contact: 5 };

const whenIdle = (fn: () => void) => {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(fn, { timeout: 1500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = globalThis.setTimeout(fn, 200);
  return () => globalThis.clearTimeout(id);
};

/**
 * Progressive enhancement of the home page: decides whether the 3D runs, then wires
 * scroll, panels, anchors and focus to the camera. Renders nothing but the overlay.
 */
export function JourneyEnhancer() {
  const mode = useJourney((s) => s.mode);
  const driver = useRef<ScrollDriver | null>(null);
  const [mountCanvas, setMountCanvas] = useState(false);

  useEffect(() => {
    const decision = decideMode(probeEnvironment());
    journey.set(decision.mode === "immersive" ? { mode: "immersive", tier: decision.tier } : { mode: "quick", reason: decision.reason });
  }, []);

  useEffect(() => {
    if (mode !== "immersive") return;
    const root = document.documentElement;
    root.classList.add("journey-3d");
    window.scrollTo(0, 0);
    let cancelled = false;

    const cancelIdle = whenIdle(() => setMountCanvas(true));
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    void (async () => {
      const [{ getCameraPath }, { startScrollDriver }] = await Promise.all([
        import("@/components/three/path"),
        import("./scroll-driver"),
      ]);
      const d = await startScrollDriver(getCameraPath().stops, { smooth });
      if (cancelled) {
        d.destroy();
        return;
      }
      driver.current = d;
      // Coming back to /#projets (browser Back from a case study): resume at that stop.
      const resume = ANCHOR_STATIONS[window.location.hash.slice(1)];
      if (resume) d.goTo(resume, { immediate: true });
    })();

    const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-station]"));
    const applyPanels = () => {
      const { station, dwelling } = journey.get();
      for (const panel of panels) panel.dataset.active = String(dwelling && Number(panel.dataset.station) === station);
    };
    applyPanels();
    const unsubscribe = journey.subscribe(applyPanels);

    // Keyboard and screen-reader users: focusing content in another stop travels there.
    const onFocusIn = (event: FocusEvent) => {
      const panel = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-station]");
      if (panel && panel.dataset.active !== "true") driver.current?.goTo(Number(panel.dataset.station));
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[href*='#']");
      if (!link || link.pathname !== window.location.pathname) return;
      const station = ANCHOR_STATIONS[link.hash.slice(1)];
      if (station === undefined || !driver.current) return;
      event.preventDefault();
      driver.current.goTo(station);
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("click", onClick);

    return () => {
      cancelled = true;
      cancelIdle();
      unsubscribe();
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("click", onClick);
      driver.current?.destroy();
      driver.current = null;
      root.classList.remove("journey-3d");
      root.style.removeProperty("--accent");
      root.style.removeProperty("--bg");
      for (const panel of panels) delete panel.dataset.active;
      setMountCanvas(false);
      journey.set({ loading: 0 });
    };
  }, [mode]);

  /** Automatic fallback on "/" → the visitor asks for the 3D anyway (remembered). */
  const enterImmersive = () => {
    writePreference("immersive");
    const decision = decideMode(probeEnvironment());
    journey.set(decision.mode === "immersive" ? { mode: "immersive", tier: decision.tier } : { mode: "quick", reason: decision.reason });
  };

  return (
    <>
      {mode === "immersive" && mountCanvas ? <Experience /> : null}
      <JourneyOverlay goTo={(i) => driver.current?.goTo(i)} enterImmersive={enterImmersive} />
    </>
  );
}
