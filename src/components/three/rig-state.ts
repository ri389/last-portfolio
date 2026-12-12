import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Object3D } from "three";

/** Smoothed camera position along the path (0..1), written by CameraRig every frame. */
export const rig = { u: 0 };

/**
 * Hides an object (and skips its animation) while the camera is far from [from, to].
 * Returns a ref telling animated children whether they should update this frame.
 */
export function useActiveRange(target: React.RefObject<Object3D | null>, from: number, to: number, margin = 0.08) {
  const active = useRef(true);
  useFrame(() => {
    const on = rig.u >= from - margin && rig.u <= to + margin;
    active.current = on;
    if (target.current) target.current.visible = on;
  }, -1);
  return active;
}
