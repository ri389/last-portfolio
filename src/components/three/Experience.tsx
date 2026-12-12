"use client";

import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { qualitySettings, type QualityTier } from "../journey/capabilities";
import { journey, useJourney } from "../journey/store";
import { CameraRig } from "./CameraRig";
import { Dust } from "./scenes/Dust";
import { Portals } from "./scenes/Portals";
import { ProjectPanels } from "./scenes/ProjectPanels";
import { ApiTunnel } from "./scenes/ApiTunnel";
import { BottomWall } from "./scenes/BottomWall";
import { DataNetwork } from "./scenes/DataNetwork";
import { FrontendCorridor } from "./scenes/FrontendCorridor";
import { InfraRoom } from "./scenes/InfraRoom";
import { SurfaceScreen } from "./scenes/SurfaceScreen";

const lower: Record<QualityTier, QualityTier> = { high: "medium", medium: "low", low: "low" };

/** Root of the 3D journey. Loaded lazily, after the HTML is interactive. */
export default function Experience() {
  const initialTier = useJourney((s) => s.tier);
  const [tier, setTier] = useState<QualityTier>(initialTier);
  const [fontsReady, setFontsReady] = useState(false);
  const [reducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const settings = qualitySettings[tier];

  useEffect(() => {
    journey.set({ loading: 0.4 });
    void document.fonts.ready.then(() => {
      setFontsReady(true);
      journey.set({ loading: Math.max(journey.get().loading, 0.6) });
    });
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0">
      <Canvas
        dpr={settings.dpr}
        gl={{ antialias: settings.antialias, powerPreference: "high-performance" }}
        camera={{ fov: 58, near: 0.1, far: 200, position: [0, 0.5, 26] }}
        onCreated={() => journey.set({ loading: Math.max(journey.get().loading, 0.8) })}
      >
        <PerformanceMonitor onDecline={() => setTier((t) => lower[t])} flipflops={2} />
        <AdaptiveDpr />
        <CameraRig reducedMotion={reducedMotion} />
        <Dust count={settings.dust} />
        <Portals fontsReady={fontsReady} />
        <Suspense fallback={null}>
          <SurfaceScreen animate={!reducedMotion} />
        </Suspense>
        <FrontendCorridor count={settings.components} />
        <ApiTunnel flows={settings.flows} animate={!reducedMotion} />
        <DataNetwork nodes={settings.nodes} pulses={settings.pulses} animate={!reducedMotion} />
        <InfraRoom animate={!reducedMotion} />
        <BottomWall fontsReady={fontsReady} />
        <ProjectPanels fontsReady={fontsReady} animate={!reducedMotion} />
      </Canvas>
    </div>
  );
}

