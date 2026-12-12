"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, type RefObject } from "react";
import type { ShaderMaterial } from "three";

/** Feeds `time` and `pointScale` to shader materials; time stands still when animation is off or the scene is culled. */
export function useShaderTime(materials: ShaderMaterial[], animate: boolean, active: RefObject<boolean>) {
  const { size, viewport } = useThree();

  useEffect(() => {
    for (const m of materials) if (m.uniforms.pointScale) m.uniforms.pointScale.value = (size.height * viewport.dpr) / 2;
  }, [materials, size.height, viewport.dpr]);

  useFrame(({ clock }) => {
    if (!animate || !active.current) return;
    const t = clock.getElapsedTime();
    for (const m of materials) m.uniforms.time!.value = t;
  });
}
