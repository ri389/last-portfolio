"use client";

import { useMemo, useRef } from "react";
import { BufferGeometry, Color, Float32BufferAttribute, type Group } from "three";
import { colors } from "@/design/tokens";
import { createRandom } from "../../journey/journey-math";
import { getPathTexture, pathGlsl, pointSizeGlsl, pointsMaterial } from "../gpu";
import { getCameraPath } from "../path";
import { useActiveRange } from "../rig-state";
import { useShaderTime } from "../use-shader-time";

/**
 * Layer 02: a tunnel of rings with requests (cyan) flowing down and responses (violet) flowing back.
 * Each particle only stores (start, angle, radius, speed); the GPU moves it along the path.
 */
const flowVertex = /* glsl */ `
  ${pathGlsl}
  ${pointSizeGlsl}
  uniform float time;
  uniform float uFrom;
  uniform float uTo;
  uniform vec3 color;
  attribute vec4 flow;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float span = uTo - uFrom;
    float u = uFrom + mod(flow.x - uFrom + flow.w * time, span);
    vColor = color;
    // Fade in/out at the tunnel ends.
    float edge = min(u - uFrom, uTo - u) / span;
    vAlpha = 0.95 * smoothstep(0.0, 0.04, edge);
    setPoint(pathPlace(u, flow.y, flow.z));
  }
`;

export function ApiTunnel({ flows, animate }: { flows: readonly [number, number]; animate: boolean }) {
  const path = getCameraPath();
  const group = useRef<Group>(null);
  const from = path.U(0.335);
  const to = path.U(0.56);
  const active = useActiveRange(group, from, to);

  const { rings, streams } = useMemo(() => {
    const ringArr: number[] = [];
    for (let u = from; u < to; u += path.U(0.0065)) {
      const i = path.index(u);
      for (let s = 0; s < 64; s++) {
        for (const a of [(s / 64) * Math.PI * 2, ((s + 1) / 64) * Math.PI * 2]) {
          const p = path.points[i]!.clone().addScaledVector(path.sides[i]!, Math.cos(a) * 7).addScaledVector(path.ups[i]!, Math.sin(a) * 7);
          ringArr.push(p.x, p.y, p.z);
        }
      }
    }
    const rings = new BufferGeometry();
    rings.setAttribute("position", new Float32BufferAttribute(ringArr, 3));

    const K = path.U(1);
    const streams = (
      [
        [flows[0], colors.cyan, 1, 1],
        [flows[1], colors.violet, -1, 2],
      ] as const
    ).map(([n, color, dir, seed]) => {
      const rnd = createRandom(30 + seed);
      const data = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) data.set([rnd.range(from, to), rnd.next() * Math.PI * 2, rnd.range(1.6, 6.2), rnd.range(0.018, 0.05) * dir * K], i * 4);
      const g = new BufferGeometry();
      g.setAttribute("flow", new Float32BufferAttribute(data, 4));
      // Position is computed in the shader; a dummy attribute keeps three's draw count right.
      g.setAttribute("position", new Float32BufferAttribute(new Float32Array(n * 3), 3));
      g.boundingSphere = rings.boundingSphere ?? (rings.computeBoundingSphere(), rings.boundingSphere);
      const material = pointsMaterial(flowVertex, {
        pathTex: { value: getPathTexture() },
        uFrom: { value: from },
        uTo: { value: to },
        color: { value: new Color(color) },
        pointSize: { value: 0.16 },
      });
      return { geometry: g, material, key: color };
    });
    return { rings, streams };
  }, [flows, from, to, path]);

  useShaderTime(
    useMemo(() => streams.map((s) => s.material), [streams]),
    animate,
    active,
  );

  return (
    <group ref={group}>
      <lineSegments geometry={rings}>
        <lineBasicMaterial color="#38BDF8" transparent opacity={0.35} />
      </lineSegments>
      {streams.map((s) => (
        <points key={s.key} geometry={s.geometry} material={s.material} frustumCulled={false} />
      ))}
    </group>
  );
}
