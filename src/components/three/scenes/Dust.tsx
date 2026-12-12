"use client";

import { useMemo } from "react";
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Vector3 } from "three";
import { createRandom } from "../../journey/journey-math";
import { dotTexture } from "../canvas-text";
import { getCameraPath } from "../path";

/** Floating dust along the whole descent: gives depth and a sense of speed. */
export function Dust({ count }: { count: number }) {
  const { geometry, map } = useMemo(() => {
    const path = getCameraPath();
    const rnd = createRandom(11);
    const v = new Vector3();
    const positions: number[] = [];
    for (let i = 0; i < count; i++) {
      path.place(rnd.next(), rnd.next() * Math.PI * 2, rnd.range(2.5, 32), v);
      positions.push(v.x, v.y, v.z);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(positions, 3));
    return { geometry: g, map: dotTexture() };
  }, [count]);

  return (
    <points geometry={geometry}>
      <pointsMaterial color="#BFD3F2" size={0.09} map={map} transparent opacity={0.55} depthWrite={false} blending={AdditiveBlending} />
    </points>
  );
}
