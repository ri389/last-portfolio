"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Color, Fog, PerspectiveCamera, Vector3 } from "three";
import { colors } from "@/design/tokens";
import { colorsAt, rgbString, smoothstep, stationState } from "../journey/journey-math";
import { journey, scroll } from "../journey/store";
import { getCameraPath } from "./path";
import { rig } from "./rig-state";

const DEPTH_METERS = 2400;

/** Moves the camera along the path from scroll progress, with pointer parallax and colour drift. */
export function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const path = getCameraPath();
  const { camera, scene, size, pointer } = useThree();
  const look = useMemo(() => new Vector3(), []);
  const tmp = useMemo(() => new Vector3(), []);
  const tmp2 = useMemo(() => new Vector3(), []);
  const parallax = useRef({ x: 0, y: 0 });
  const last = useRef({ accent: "", depth: "" });
  const firstFrame = useRef(true);

  useEffect(() => {
    scene.background = new Color(colors.bg);
    scene.fog = new Fog(colors.bg, 10, 70);
    rig.u = stationState(scroll.progress, path.stops).u;
  }, [scene, path]);

  useEffect(() => {
    const cam = camera as PerspectiveCamera;
    cam.fov = size.width / size.height < 0.8 ? 72 : 58;
    cam.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((_, delta) => {
    const s = stationState(scroll.progress, path.stops);
    const ease = reducedMotion ? 1 : 1 - Math.pow(1 - 0.07, Math.min(delta, 0.05) * 60);
    rig.u += (s.u - rig.u) * ease;
    const cu = rig.u;

    const p = parallax.current;
    p.x += (pointer.x * 0.5 - p.x) * 0.04;
    p.y += (-pointer.y * 0.5 - p.y) * 0.04;

    const i = path.index(cu);
    camera.position.copy(path.points[i]!).addScaledVector(path.sides[i]!, p.x * 0.8).addScaledVector(path.ups[i]!, -p.y * 0.5);
    const li = path.index(Math.min(1, cu + 0.025));
    look.copy(path.points[li]!).addScaledVector(path.sides[li]!, p.x * 3).addScaledVector(path.ups[li]!, -p.y * 2);

    // Entering the infra room, then turning to face the contact wall (prototype timing).
    const { U } = path;
    if (cu > U(0.93) && cu < U(0.99)) {
      const f = smoothstep((cu - U(0.93)) / U(0.03)) * (1 - smoothstep((cu - U(0.97)) / U(0.02)));
      look.lerp(tmp2.copy(path.roomEnd).add(tmp.set(0, 0.4, -8)), f);
    }
    if (cu > 0.95) look.lerp(path.wall, smoothstep((cu - 0.95) / 0.03));
    camera.lookAt(look);

    const { bg, accent } = colorsAt(cu, path.stops);
    (scene.background as Color).setRGB(bg[0] / 255, bg[1] / 255, bg[2] / 255).convertSRGBToLinear();
    (scene.fog as Fog).color.copy(scene.background as Color);
    const accentCss = rgbString(accent);
    if (accentCss !== last.current.accent) {
      last.current.accent = accentCss;
      document.documentElement.style.setProperty("--accent", accentCss);
      document.documentElement.style.setProperty("--bg", rgbString(bg));
    }

    // Distance travelled along the path, so the gauge keeps growing in the flat bottom corridor.
    const depth = `−${Math.round(cu * DEPTH_METERS).toLocaleString("fr-FR")} m`;
    if (depth !== last.current.depth) {
      last.current.depth = depth;
      const el = document.getElementById("journey-depth");
      if (el) el.textContent = depth;
    }

    if (firstFrame.current) {
      firstFrame.current = false;
      journey.set({ loading: 1 });
    }
  });

  return null;
}
