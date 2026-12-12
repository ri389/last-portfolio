"use client";

import { useMemo, useRef } from "react";
import { BufferGeometry, Float32BufferAttribute, Vector3, type Group } from "three";
import { colors } from "@/design/tokens";
import { createRandom } from "../../journey/journey-math";
import { getCameraPath } from "../path";
import { useActiveRange } from "../rig-state";

/** Layer 01: a corridor of floating interface components (cards, inputs, buttons) in wireframe. */
export function FrontendCorridor({ count }: { count: number }) {
  const path = getCameraPath();
  const group = useRef<Group>(null);
  const from = path.U(0.1);
  const to = path.U(0.31);
  useActiveRange(group, from, to);

  const geometry = useMemo(() => {
    const rnd = createRandom(21);
    const arr: number[] = [];
    const v = new Vector3();
    const rect = (c: Vector3, a: Vector3, b: Vector3, w: number, h: number) => {
      const p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => c.clone().addScaledVector(a, (i! * w) / 2).addScaledVector(b, (j! * h) / 2));
      for (let k = 0; k < 4; k++) {
        const q = p[k]!;
        const r = p[(k + 1) % 4]!;
        arr.push(q.x, q.y, q.z, r.x, r.y, r.z);
      }
    };
    for (let k = 0; k < count; k++) {
      const u = rnd.range(from, to);
      const i = path.index(u);
      path.place(u, rnd.next() * Math.PI * 2, rnd.range(3.6, 13), v);
      const rot = rnd.range(-0.25, 0.25);
      const a = path.sides[i]!.clone().multiplyScalar(Math.cos(rot)).addScaledVector(path.ups[i]!, Math.sin(rot));
      const b = path.ups[i]!.clone().multiplyScalar(Math.cos(rot)).addScaledVector(path.sides[i]!, -Math.sin(rot));
      const w = rnd.range(0.8, 3.2);
      const h = rnd.range(0.5, 2.2);
      rect(v.clone(), a, b, w, h);
      // Title bar, or an inner button.
      if (rnd.next() < 0.5) rect(v.clone().addScaledVector(b, h / 2 - h * 0.18), a, b, w, h * 0.0001);
      if (rnd.next() < 0.3) rect(v.clone().addScaledVector(a, -w / 4).addScaledVector(b, -h / 6), a, b, w / 3, h / 4);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(arr, 3));
    return g;
  }, [count, from, to, path]);

  return (
    <group ref={group}>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color={colors.cyan} transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
}
